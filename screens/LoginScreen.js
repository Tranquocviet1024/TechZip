import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useUserStore } from '../store/userStore';
import FormInput from '../components/FormInput';
import Button from '../components/Button';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'; // Thêm sendPasswordResetEmail
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';

export default function LoginScreen() {
  const navigation = useNavigation();
  const { login } = useUserStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Vui lòng nhập email';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email không đúng định dạng';
    }

    if (!formData.password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkLoginAttempts = async (email) => {
    try {
      const loginAttemptsDoc = doc(db, 'loginAttempts', email);
      const docSnap = await getDoc(loginAttemptsDoc);
      const maxAttempts = 5;
      const lockoutDuration = 15 * 60 * 1000; // 15 phút (miliseconds)

      if (docSnap.exists()) {
        const data = docSnap.data();
        const { attempts, lastAttempt, lockoutUntil } = data;

        const now = Date.now();
        if (lockoutUntil && now < lockoutUntil) {
          const remainingMinutes = Math.ceil((lockoutUntil - now) / 1000 / 60);
          return {
            isLocked: true,
            message: `Tài khoản đã bị khóa tạm thời do đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${remainingMinutes} phút.`,
          };
        }

        return { isLocked: false, attempts: attempts || 0, lastAttempt };
      }
      return { isLocked: false, attempts: 0 };
    } catch (error) {
      console.error('Error checking login attempts:', error);
      return { isLocked: false, attempts: 0 };
    }
  };

  const updateLoginAttempts = async (email, attempts, lockoutUntil = null) => {
    try {
      await setDoc(doc(db, 'loginAttempts', email), {
        attempts,
        lastAttempt: Date.now(),
        lockoutUntil,
      }, { merge: true });
    } catch (error) {
      console.error('Error updating login attempts:', error);
    }
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Kiểm tra số lần thử đăng nhập
      const loginCheck = await checkLoginAttempts(formData.email);
      if (loginCheck.isLocked) {
        Alert.alert('Tài khoản bị khóa', loginCheck.message);
        setIsLoading(false);
        return;
      }

      // Đăng nhập với Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // Đăng nhập thành công, xóa số lần thử đăng nhập
      await updateLoginAttempts(formData.email, 0);

      // Lấy thông tin người dùng từ Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();

        // Cập nhật userStore
        login({
          id: user.uid,
          name: userData.name,
          email: userData.email,
          phone: userData.phone || '',
          address: userData.address || {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: '',
          },
        });

        navigation.navigate('MainTabs', { screen: 'Profile' });
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin người dùng trong hệ thống. Vui lòng liên hệ hỗ trợ.');
      }
    } catch (error) {
      let errorMessage = 'Đã xảy ra lỗi. Vui lòng thử lại sau.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'Email không tồn tại trong hệ thống.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Mật khẩu không đúng. Vui lòng kiểm tra lại.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email không hợp lệ. Vui lòng nhập đúng định dạng email.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau vài phút.';
      }

      // Cập nhật số lần thử đăng nhập thất bại
      const loginCheck = await checkLoginAttempts(formData.email);
      const newAttempts = loginCheck.attempts + 1;
      const maxAttempts = 5;
      let lockoutUntil = null;

      if (newAttempts >= maxAttempts) {
        lockoutUntil = Date.now() + 15 * 60 * 1000; // Khóa 15 phút
        errorMessage = 'Tài khoản đã bị khóa tạm thời do đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.';
      }

      await updateLoginAttempts(formData.email, newAttempts, lockoutUntil);
      Alert.alert('Lỗi đăng nhập', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email) {
      Alert.alert('Lỗi', 'Vui lòng nhập email để đặt lại mật khẩu.');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      Alert.alert('Lỗi', 'Email không hợp lệ. Vui lòng nhập đúng định dạng email.');
      return;
    }

    setIsLoading(true);

    try {
      await sendPasswordResetEmail(auth, formData.email);
      Alert.alert('Thành công', 'Email đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư của bạn.');
    } catch (error) {
      let errorMessage = 'Đã xảy ra lỗi. Vui lòng thử lại sau.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'Email không tồn tại trong hệ thống.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email không hợp lệ.';
      }
      Alert.alert('Lỗi', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });

    if (errors[field]) {
      setErrors({
        ...errors,
        [field]: undefined,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <Text style={styles.title}>Chào mừng trở lại</Text>
            <Text style={styles.subtitle}>Đăng nhập để tiếp tục mua sắm</Text>

            <View style={styles.form}>
              <FormInput
                label="Email"
                placeholder="Nhập email của bạn"
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                error={errors.email}
                required
                editable={!isLoading}
              />
              <FormInput
                label="Mật khẩu"
                placeholder="Nhập mật khẩu của bạn"
                isPassword
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                error={errors.password}
                required
                editable={!isLoading}
              />
              <TouchableOpacity
                style={styles.forgotPasswordButton}
                onPress={handleForgotPassword}
                disabled={isLoading}
              >
                <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
              <Button
                title="Đăng nhập"
                onPress={handleLogin}
                variant="primary"
                size="large"
                fullWidth
                loading={isLoading}
                disabled={isLoading}
                style={styles.loginButton}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Chưa có tài khoản? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.signUpText}>Đăng ký</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.gray[500],
    marginBottom: 32,
  },
  form: {
    marginBottom: 24,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  loginButton: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingBottom: 24,
  },
  footerText: {
    fontSize: 14,
    color: colors.gray[500],
  },
  signUpText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
});