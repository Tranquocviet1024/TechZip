import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { useUserStore } from '../store/userStore';
import { useFavoriteStore } from '../store/favoriteStore';
import Header from '../components/Header';
import Button from '../components/Button';
import FavoriteItem from '../components/FavoriteItem';

function WishlistScreen() {
  const navigation = useNavigation();
  const { user, isAuthenticated } = useUserStore();
  const { favorites, toggleFavorite } = useFavoriteStore();
  const [isProcessing, setIsProcessing] = useState({});

  if (!isAuthenticated || !user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Header title="Danh sách yêu thích" showBackButton />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Vui lòng đăng nhập để xem danh sách yêu thích.</Text>
          <Button
            title="Đăng nhập"
            onPress={() => navigation.navigate('Login')}
            variant="primary"
            style={styles.shopNowButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  const handleRemoveFromWishlist = async (item) => {
    if (isProcessing[item.id]) return;
    if (!item || !item.productId || !item.productName || !item.productPrice || !item.productImage) {
      console.log('Item không hợp lệ:', item);
      Alert.alert('Lỗi', 'Thông tin sản phẩm không hợp lệ. Vui lòng thử lại.');
      return;
    }

    console.log('Xóa sản phẩm khỏi danh sách yêu thích:', item.id, item.productName);
    setIsProcessing((prev) => ({ ...prev, [item.id]: true }));
    try {
      await toggleFavorite({
        id: item.productId, // Sử dụng productId thay vì item.id
        name: item.productName,
        price: item.productPrice,
        images: [item.productImage],
      });
      Alert.alert('Thành công', 'Đã xóa sản phẩm khỏi danh sách yêu thích.');
    } catch (error) {
      console.error('Lỗi khi xóa khỏi danh sách yêu thích:', error);
      Alert.alert(
        'Lỗi',
        error.message === 'Vui lòng đăng nhập để sử dụng tính năng này'
          ? 'Vui lòng đăng nhập để tiếp tục.'
          : error.message === 'Thông tin sản phẩm không hợp lệ.'
          ? 'Thông tin sản phẩm không hợp lệ. Vui lòng thử lại.'
          : 'Không thể xóa sản phẩm khỏi danh sách yêu thích.'
      );
      if (error.message === 'Vui lòng đăng nhập để sử dụng tính năng này') {
        navigation.navigate('Login');
      }
    } finally {
      setIsProcessing((prev) => ({ ...prev, [item.id]: false }));
    }
  };

  // Log để kiểm tra dữ liệu favorites
  console.log('Favorites data:', JSON.stringify(favorites, null, 2));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Header title="Danh sách yêu thích" showBackButton />
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Danh sách yêu thích của bạn đang trống</Text>
          <Button
            title="Mua sắm ngay"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
            variant="primary"
            style={styles.shopNowButton}
          />
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id} // Sử dụng item.id vì Firestore đã được làm sạch
          renderItem={({ item }) => (
            <FavoriteItem
              item={item}
              onRemove={handleRemoveFromWishlist}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 18,
    color: colors.gray[500],
    marginBottom: 16,
    textAlign: 'center',
  },
  shopNowButton: {
    marginTop: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 32,
  },
});

export default WishlistScreen;