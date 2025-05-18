import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ChevronRight,
  CreditCard,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Settings,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useUserStore } from '../store/userStore';
import { useFavoriteStore } from '../store/favoriteStore';
import Button from '../components/Button';
import Header from '../components/Header';

function ProfileScreen() {
  const navigation = useNavigation();
  const { user, isAuthenticated, logout } = useUserStore();
  const { clearFavorites } = useFavoriteStore();

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Đăng xuất',
          onPress: async () => {
            try {
              console.log('Starting logout process');
              clearFavorites();
              await logout();
              console.log('Logout completed, navigating to Login');
              navigation.navigate('Login');
            } catch (error) {
              console.error('Lỗi khi đăng xuất:', error);
              Alert.alert('Lỗi', 'Không thể đăng xuất. Vui lòng thử lại.');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const MenuItem = ({ icon, title, onPress }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        {icon}
        <Text style={styles.menuItemTitle}>{title}</Text>
      </View>
      <ChevronRight size={20} color={colors.gray[400]} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      <Header title="Hồ sơ" showBackButton={false} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {isAuthenticated && user ? (
          <View style={styles.profileContainer}>
            <Image 
              source={{ uri: user.avatar }} 
              style={styles.avatar} 
            />
            <View style={styles.profileInfo}>
              <Text style={styles.name}>{user.displayName}</Text>
              <Text style={styles.email}>{user.email}</Text>
            </View>
            <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('EditProfile')} >
              <Text style={styles.editButtonText}>Chỉnh sửa</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.loginContainer}>
            <UserIcon size={64} color={colors.gray[300]} />
            <Text style={styles.loginTitle}>Đăng nhập vào tài khoản của bạn</Text>
            <Text style={styles.loginText}>
              Đăng nhập để truy cập đơn hàng, danh sách yêu thích và nhiều hơn nữa.
            </Text>
            <Button
              title="Đăng nhập"
              onPress={() => navigation.navigate('Login')}
              variant="primary"
              style={styles.loginButton}
            />
            <TouchableOpacity 
              style={styles.registerButton}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.registerButtonText}>Tạo tài khoản</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.menuContainer}>
          <Text style={styles.menuTitle}>Tài khoản của tôi</Text>
          
          <MenuItem 
            icon={<ShoppingBag size={20} color={colors.primary} />} 
            title="Đơn hàng của tôi" 
            onPress={() => navigation.navigate('OrderHistory')}
          />
          
          <MenuItem
            icon={<Heart size={20} color={colors.primary} />}
            title="Yêu thích"
            onPress={() => navigation.navigate('Wishlist')}
          />
          
          <MenuItem 
            icon={<MapPin size={20} color={colors.primary} />} 
            title="Địa chỉ giao hàng" 
            onPress={() => navigation.navigate('NotFound')}
          />
          
          <MenuItem 
            icon={<CreditCard size={20} color={colors.primary} />} 
            title="Phương thức thanh toán" 
            onPress={() => navigation.navigate('NotFound')}
          />
        </View>
        
        <View style={styles.menuContainer}>
          <Text style={styles.menuTitle}>Cài đặt</Text>
          
          <MenuItem 
            icon={<Settings size={20} color={colors.primary} />} 
            title="Cài đặt ứng dụng" 
            onPress={() => navigation.navigate('NotFound')}
          />
          
          <MenuItem 
            icon={<HelpCircle size={20} color={colors.primary} />} 
            title="Hỗ trợ & Trợ giúp" 
            onPress={() => navigation.navigate('NotFound')}
          />
        </View>
        
        {isAuthenticated && (
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={handleLogout}
          >
            <LogOut size={20} color={colors.notification} />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
        )}
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>eMarket v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.white,
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: colors.gray[500],
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.gray[100],
  },
  editButtonText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  loginContainer: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.white,
    marginBottom: 16,
  },
  loginTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  loginText: {
    fontSize: 14,
    color: colors.gray[500],
    textAlign: 'center',
    marginBottom: 16,
  },
  loginButton: {
    marginTop: 8,
    width: '100%',
  },
  registerButton: {
    marginTop: 12,
    paddingVertical: 8,
  },
  registerButtonText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  menuContainer: {
    backgroundColor: colors.white,
    marginBottom: 16,
    paddingVertical: 8,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemTitle: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingVertical: 16,
    marginBottom: 16,
  },
  logoutText: {
    fontSize: 16,
    color: colors.notification,
    fontWeight: '500',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 16,
  },
  footerText: {
    fontSize: 12,
    color: colors.gray[500],
  },
});

export default ProfileScreen;