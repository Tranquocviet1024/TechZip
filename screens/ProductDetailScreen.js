import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Share,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Heart, Minus, Plus, Share as ShareIcon, Star } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useCartStore } from '../store/cartStore';
import { useFavoriteStore } from '../store/favoriteStore';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import Button from '../components/Button';
import Header from '../components/Header';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const id = route?.params?.id;
  const { addItem } = useCartStore();
  const { toggleFavorite, isFavorite, favorites } = useFavoriteStore(); // Thêm favorites để kích hoạt re-render
  const [product, setProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false); // Ngăn chặn nhấn liên tục
  const favorite = product ? isFavorite(product.id) : false;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const productDoc = await getDoc(doc(db, 'products', id));
        if (productDoc.exists()) {
          const productData = { id: productDoc.id, ...productDoc.data() };
          console.log('Dữ liệu sản phẩm:', productData);
          if (!productData.name || !productData.price || !productData.images || !productData.images.length) {
            throw new Error('Dữ liệu sản phẩm không đầy đủ.');
          }
          setProduct(productData);
          setSelectedColor(productData.colors?.[0] || null);
          setSelectedSize(productData.sizes?.[0] || null);
        } else {
          console.log('Không tìm thấy sản phẩm với ID:', id);
          setProduct(null);
        }
      } catch (error) {
        console.error('Lỗi khi lấy sản phẩm từ Firestore:', error);
        Alert.alert('Lỗi', 'Không thể tải thông tin sản phẩm. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    } else {
      setLoading(false);
    }
  }, [id]);

  const handleAddToCart = async () => {
    if (quantity > product.stock) {
      Alert.alert('Lỗi', `Sản phẩm chỉ còn ${product.stock} đơn vị trong kho. Vui lòng điều chỉnh số lượng.`);
      return;
    }
  
    await addItem(product, quantity, selectedColor, selectedSize);
    navigation.navigate('MainTabs', { screen: 'Cart' });
  };

  const handleBuyNow = () => {
    if (quantity > product.stock) {
      Alert.alert('Lỗi', `Sản phẩm chỉ còn ${product.stock} đơn vị trong kho. Vui lòng điều chỉnh số lượng.`);
      return;
    }

    addItem(product, quantity, selectedColor, selectedSize);
    navigation.navigate('Checkout');
  };

  const handleFavoritePress = async () => {
    if (isProcessing) return; // Ngăn chặn nhấn liên tục
    if (!product || !product.id || !product.name || !product.price || !product.images || !product.images.length) {
      console.log('Product không hợp lệ:', product);
      Alert.alert('Lỗi', 'Thông tin sản phẩm không hợp lệ. Vui lòng thử lại.');
      return;
    }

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

  const handleSharePress = async () => {
    try {
      await Share.share({
        message: `Hãy xem sản phẩm tuyệt vời này: ${product.name} - Giá: $${product.price.toFixed(2)}\nMua ngay tại ứng dụng của chúng tôi!`,
        url: `https://your-app.com/products/${product.id}`,
        title: `Chia sẻ sản phẩm: ${product.name}`,
      });
    } catch (error) {
      console.error('Lỗi khi chia sẻ sản phẩm:', error);
      Alert.alert('Lỗi', 'Không thể chia sẻ sản phẩm. Vui lòng thử lại.');
    }
  };

  const handleIncrement = () => {
    if (quantity + 1 > product.stock) {
      Alert.alert('Lỗi', `Sản phẩm chỉ còn ${product.stock} đơn vị trong kho.`);
      return;
    }
    setQuantity((prev) => prev + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const renderColorOption = (color) => (
    <TouchableOpacity
      key={color}
      style={[
        styles.colorOption,
        { backgroundColor: color },
        selectedColor === color && styles.selectedColorOption,
      ]}
      onPress={() => setSelectedColor(color)}
    />
  );

  const renderSizeOption = (size) => (
    <TouchableOpacity
      key={size}
      style={[
        styles.sizeOption,
        selectedSize === size && styles.selectedSizeOption,
      ]}
      onPress={() => setSelectedSize(size)}
    >
      <Text
        style={[
          styles.sizeOptionText,
          selectedSize === size && styles.selectedSizeOptionText,
        ]}
      >
        {size}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Header showBackButton />
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!id) {
    return (
      <SafeAreaView style={styles.container}>
        <Header showBackButton title="Thiếu thông tin sản phẩm" />
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>Không có ID sản phẩm</Text>
          <Button
            title="Quay lại"
            onPress={() => navigation.goBack()}
            variant="primary"
            style={styles.goBackButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.container}>
        <Header showBackButton title="Không tìm thấy sản phẩm" />
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>Không tìm thấy sản phẩm</Text>
          <Button
            title="Quay lại"
            onPress={() => navigation.goBack()}
            variant="primary"
            style={styles.goBackButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Header showBackButton />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.images[activeImageIndex] }}
            style={styles.mainImage}
            resizeMode="cover"
          />
          <View style={styles.thumbnailsContainer}>
            {product.images.map((image, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.thumbnailButton,
                  activeImageIndex === index && styles.activeThumbnail,
                ]}
                onPress={() => setActiveImageIndex(index)}
              >
                <Image
                  source={{ uri: image }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.infoContainer}>
          <View style={styles.titleContainer}>
            <Text style={styles.name}>{product.name}</Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleFavoritePress}
                disabled={isProcessing}
              >
                <Heart
                  size={24}
                  color={favorite ? colors.notification : colors.gray[400]}
                  fill={favorite ? colors.notification : 'none'}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleSharePress}
              >
                <ShareIcon size={24} color={colors.gray[400]} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.ratingContainer}>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={16}
                  color={
                    star <= product.rating ? colors.secondary : colors.gray[300]
                  }
                  fill={star <= product.rating ? colors.secondary : 'none'}
                />
              ))}
            </View>
            <Text style={styles.ratingText}>
              {product.rating.toFixed(1)} ({product.reviews} đánh giá)
            </Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>
                ${product.originalPrice.toFixed(2)}
              </Text>
            )}
          </View>
          <Text style={styles.description}>{product.description}</Text>
          <View style={styles.stockContainer}>
            <Text style={styles.stockText}>Tồn kho: {product.stock} sản phẩm</Text>
          </View>
          {product.colors && product.colors.length > 0 && (
            <View style={styles.optionsSection}>
              <Text style={styles.optionsTitle}>Màu sắc</Text>
              <View style={styles.colorOptionsContainer}>
                {product.colors.map(renderColorOption)}
              </View>
            </View>
          )}
          {product.sizes && product.sizes.length > 0 && (
            <View style={styles.optionsSection}>
              <Text style={styles.optionsTitle}>Kích thước</Text>
              <View style={styles.sizeOptionsContainer}>
                {product.sizes.map(renderSizeOption)}
              </View>
            </View>
          )}
          <View style={styles.optionsSection}>
            <Text style={styles.optionsTitle}>Số lượng</Text>
            <View style={styles.quantityContainer}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={handleDecrement}
                disabled={quantity <= 1}
              >
                <Minus
                  size={20}
                  color={quantity <= 1 ? colors.gray[300] : colors.text}
                />
              </TouchableOpacity>
              <Text style={styles.quantity}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={handleIncrement}
              >
                <Plus size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={styles.bottomActions}>
        <Button
          title="Thêm vào giỏ hàng"
          onPress={handleAddToCart}
          variant="outline"
          style={styles.cartButton}
        />
        <Button
          title="Mua ngay"
          onPress={handleBuyNow}
          variant="primary"
          style={styles.buyButton}
        />
      </View>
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
  imageContainer: {
    backgroundColor: colors.white,
  },
  mainImage: {
    width: width,
    height: width,
  },
  thumbnailsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  thumbnailButton: {
    width: 64,
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gray[200],
    overflow: 'hidden',
  },
  activeThumbnail: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    backgroundColor: colors.white,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 100,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    marginRight: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 14,
    color: colors.gray[500],
    marginLeft: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
  },
  originalPrice: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.gray[500],
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.gray[600],
    marginTop: 16,
  },
  stockContainer: {
    marginTop: 16,
  },
  stockText: {
    fontSize: 14,
    color: colors.gray[600],
  },
  optionsSection: {
    marginTop: 24,
  },
  optionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  colorOptionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  selectedColorOption: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  sizeOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  sizeOption: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedSizeOption: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  sizeOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  selectedSizeOptionText: {
    color: colors.white,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray[100],
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  quantityButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    paddingHorizontal: 16,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    gap: 12,
  },
  cartButton: {
    flex: 1,
    backgroundColor: '#4A90E2',
  },
  buyButton: {
    flex: 1,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundText: {
    fontSize: 18,
    color: colors.gray[500],
    marginBottom: 16,
  },
  goBackButton: {
    marginTop: 16,
  },
});