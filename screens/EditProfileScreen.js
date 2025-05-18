import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { useUserStore } from '../store/userStore';
import { db, storage } from '../config/firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { launchImageLibrary } from 'react-native-image-picker';
import Button from '../components/Button';
import Header from '../components/Header';

function EditProfileScreen() {
  const navigation = useNavigation();
  const { user, updateProfile } = useUserStore();

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [state, setState] = useState(user?.address?.state || '');
  const [zipCode, setZipCode] = useState(user?.address?.zipCode || '');
  const [country, setCountry] = useState(user?.address?.country || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || 'https://via.placeholder.com/64');
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSelectImage = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.5 }, async (response) => {
      if (response.didCancel) {
        console.log('Người dùng hủy chọn ảnh');
      } else if (response.errorCode) {
        Alert.alert('Lỗi', `Không thể chọn ảnh: ${response.errorMessage}`);
      } else if (response.assets && response.assets[0].uri) {
        const uri = response.assets[0].uri;
        setAvatar(uri);
      }
    });
  };

  const handleSave = async () => {
    if (!name || !email) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ họ tên và email.');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Lỗi', 'Email không hợp lệ. Vui lòng nhập đúng định dạng email.');
      return;
    }

    setLoading(true);

    let avatarUrl = avatar;
    try {
      if (avatar.startsWith('file://')) {
        const response = await fetch(avatar);
        const blob = await response.blob();
        const storageRef = ref(storage, `avatars/${user.uid}/${Date.now()}.jpg`);
        await uploadBytes(storageRef, blob);
        avatarUrl = await getDownloadURL(storageRef);
      }

      const updatedUser = {
        displayName: name,
        email,
        address: {
          street,
          city,
          state,
          zipCode,
          country,
        },
        phone,
        avatar: avatarUrl,
      };

      await setDoc(doc(db, 'users', user.uid), updatedUser, { merge: true });
      await updateProfile(updatedUser);

      Alert.alert('Thành công', 'Thông tin đã được cập nhật.', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('Lỗi khi cập nhật hồ sơ:', error);
      Alert.alert('Lỗi', `Có lỗi xảy ra khi cập nhật thông tin: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Header title="Chỉnh sửa hồ sơ" showBackButton />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: avatar }} style={styles.avatar} defaultSource={{ uri: 'https://via.placeholder.com/64' }} />
              <TouchableOpacity
                style={styles.changeAvatarButton}
                onPress={handleSelectImage}
                disabled={loading}
              >
                <Text style={styles.changeAvatarText}>Thay đổi ảnh</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Họ tên</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Nhập họ tên"
              editable={!loading}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Nhập email"
              keyboardType="email-address"
              editable={!loading}
            />

            <Text style={styles.label}>Địa chỉ</Text>
            <TextInput
              style={styles.input}
              value={street}
              onChangeText={setStreet}
              placeholder="Đường/Phố"
              editable={!loading}
            />
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder="Thành phố"
              editable={!loading}
            />
            <TextInput
              style={styles.input}
              value={state}
              onChangeText={setState}
              placeholder="Tỉnh/Bang"
              editable={!loading}
            />
            <TextInput
              style={styles.input}
              value={zipCode}
              onChangeText={setZipCode}
              placeholder="Mã bưu điện"
              keyboardType="numeric"
              editable={!loading}
            />
            <TextInput
              style={styles.input}
              value={country}
              onChangeText={setCountry}
              placeholder="Quốc gia"
              editable={!loading}
            />

            <Text style={styles.label}>Số điện thoại</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="Nhập số điện thoại"
              keyboardType="phone-pad"
              editable={!loading}
            />

            <Button
              title={loading ? 'Đang lưu...' : 'Lưu thay đổi'}
              onPress={handleSave}
              variant="primary"
              style={styles.saveButton}
              disabled={loading}
            />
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
  flex: {
  flex: 1,
},
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20, // Đệm dưới để nội dung không bị che
  },
  formContainer: {
    padding: 16,
    backgroundColor: colors.white,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  changeAvatarButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.gray[100],
  },
  changeAvatarText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 16,
  },
});

export default EditProfileScreen;