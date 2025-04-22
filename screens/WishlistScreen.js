import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Trash2 } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useUserStore } from '../store/userStore';
import { useFavoriteStore } from '../store/favoriteStore';
import Header from '../components/Header';
import Button from '../components/Button';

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
        id: item.id,
        productId: item.productId,
        name: item.productName,
        price: item.productPrice,
        images: [item.productImage],
      });
      Alert.alert('Thành công', 'Đã xóa sản phẩm khỏi danh sách yêu thích.');
    } catch (error) {
      console.error('Lỗi khi xóa khỏi danh sách yêu thích:', error);
      Alert.alert(
        'Lỗi',
        error.message === 'Yêu cầu đăng nhập để thêm vào danh sách yêu thích.'
          ? 'Vui lòng đăng nhập để tiếp tục.'
          : error.message === 'Thông tin sản phẩm không hợp lệ.'
          ? 'Thông tin sản phẩm không hợp lệ. Vui lòng thử lại.'
          : 'Không thể xóa sản phẩm khỏi danh sách yêu thích.'
      );
      if (error.message === 'Yêu cầu đăng nhập để thêm vào danh sách yêu thích.') {
        navigation.navigate('Login');
      }
    } finally {
      setIsProcessing((prev) => ({ ...prev, [item.id]: false }));
    }
  };

  const renderItem = ({ item }) => {
    console.log('Render item:', item.id, item.productName);
    return (
      <View style={styles.itemContainer}>
        <TouchableOpacity
          style={styles.itemContent}
          onPress={() => navigation.navigate('ProductDetail', { id: item.productId })}
        >
          <Image
            source={{ uri: item.productImage }}
            style={styles.itemImage}
            resizeMode="cover"
          />
          <View style={styles.itemInfo}>
            <Text style={styles.itemName} numberOfLines={2}>
              {item.productName}
            </Text>
            <Text style={styles.itemPrice}>${item.productPrice.toFixed(2)}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveFromWishlist(item)}
          disabled={isProcessing[item.id]}
        >
          <Trash2 size={20} color={colors.gray[500]} />
        </TouchableOpacity>
      </View>
    );
  };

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
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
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
  listContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 32,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    padding: 12,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  removeButton: {
    padding: 12,
  },
});

export default WishlistScreen;