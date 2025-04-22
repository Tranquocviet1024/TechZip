import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Heart } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useFavoriteStore } from '../store/favoriteStore';

export default function ProductCard({ product, size = 'medium' }) {
  const navigation = useNavigation();
  const { toggleFavorite, isFavorite, favorites } = useFavoriteStore();
  const favorite = isFavorite(product.id);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePress = () => {
    navigation.navigate('ProductDetail', { id: product.id });
  };

  const handleFavoritePress = async () => {
    if (isProcessing) return;
    if (!product || !product.id || !product.name || !product.price || !product.images || !product.images.length) {
      console.log('Product không hợp lệ:', product);
      Alert.alert('Lỗi', 'Thông tin sản phẩm không hợp lệ. Vui lòng thử lại.');
      return;
    }

    console.log('Nhấn yêu thích cho sản phẩm:', product.id, product.name);
    setIsProcessing(true);
    try {
      await toggleFavorite(product);
      Alert.alert(
        'Thành công',
        isFavorite(product.id)
          ? 'Đã thêm sản phẩm vào danh sách yêu thích.'
          : 'Đã xóa sản phẩm khỏi danh sách yêu thích.'
      );
    } catch (error) {
      console.error('Lỗi khi thay đổi danh sách yêu thích:', error);
      Alert.alert(
        'Lỗi',
        error.message === 'Yêu cầu đăng nhập để thêm vào danh sách yêu thích.'
          ? 'Vui lòng đăng nhập để thêm vào danh sách yêu thích.'
          : error.message === 'Thông tin sản phẩm không hợp lệ.'
          ? 'Thông tin sản phẩm không hợp lệ. Vui lòng thử lại.'
          : 'Không thể thay đổi danh sách yêu thích.'
      );
      if (error.message === 'Yêu cầu đăng nhập để thêm vào danh sách yêu thích.') {
        navigation.navigate('Login');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getCardWidth = () => {
    switch (size) {
      case 'small':
        return (width - 48) / 2.5;
      case 'medium':
        return (width - 40) / 2;
      case 'large':
        return width - 32;
      default:
        return (width - 40) / 2;
    }
  };

  const getCardHeight = () => {
    switch (size) {
      case 'small':
        return 180;
      case 'medium':
        return 220;
      case 'large':
        return 280;
      default:
        return 220;
    }
  };

  const { width } = Dimensions.get('window');

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          width: getCardWidth(),
          height: getCardHeight(),
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.images[0] }}
          style={styles.image}
          resizeMode="cover"
        />
        {product.isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>MỚI</Text>
          </View>
        )}
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={handleFavoritePress}
          hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          disabled={isProcessing}
        >
          <Heart
            size={20}
            color={favorite ? colors.notification : colors.white}
            fill={favorite ? colors.notification : 'none'}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
          {product.originalPrice && (
            <Text style={styles.originalPrice}>
              ${product.originalPrice.toFixed(2)}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  newBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  newBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '600',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  originalPrice: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.gray[500],
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
});