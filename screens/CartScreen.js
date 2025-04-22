import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ShoppingBag } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useCartStore } from '../store/cartStore';
import { useUserStore } from '../store/userStore';
import { db } from '../config/firebaseConfig';
import { doc, setDoc, getDoc, getDocs, collection, query, where } from 'firebase/firestore';
import CartItem from '../components/CartItem';
import Button from '../components/Button';
import Header from '../components/Header';
import debounce from 'lodash/debounce'; // Thêm lodash để debounce

export default function CartScreen() {
  const navigation = useNavigation();
  const { items, getTotal, clearCart, setItems } = useCartStore();
  const { user, isAuthenticated } = useUserStore();
  const [loading, setLoading] = useState(true);

  // Đồng bộ giỏ hàng với Firestore khi người dùng đăng nhập
  useEffect(() => {
    const fetchCart = async () => {
      if (isAuthenticated && user?.id) {
        try {
          const cartDoc = await getDoc(doc(db, 'carts', user.id));
          if (cartDoc.exists()) {
            const cartData = cartDoc.data().items || [];
            // Lọc trùng lặp dựa trên product.id
            const uniqueItems = Array.from(
              new Map(cartData.map((item) => [item.product.id, item])).values()
            ).filter(
              (item) =>
                item.product &&
                item.product.id &&
                item.product.name &&
                item.product.price &&
                item.quantity > 0
            );
            console.log('Giỏ hàng từ Firestore:', uniqueItems);
            setItems(uniqueItems);
          }
        } catch (error) {
          console.error('Lỗi khi lấy giỏ hàng từ Firestore:', error);
          Alert.alert('Lỗi', 'Không thể tải giỏ hàng. Vui lòng thử lại.');
        }
      }
      setLoading(false);
    };

    fetchCart();
  }, [isAuthenticated, user, setItems]);

  // Cập nhật Firestore khi giỏ hàng thay đổi (debounced để tránh gọi quá nhiều)
  const updateCartInFirestore = debounce(async () => {
    if (isAuthenticated && user?.id) {
      try {
        // Lọc trùng lặp trước khi lưu
        const uniqueItems = Array.from(
          new Map(items.map((item) => [item.product.id, item])).values()
        );
        console.log('Cập nhật giỏ hàng lên Firestore:', uniqueItems);
        await setDoc(
          doc(db, 'carts', user.id),
          { userId: user.id, items: uniqueItems },
          { merge: true }
        );
      } catch (error) {
        console.error('Lỗi khi cập nhật giỏ hàng lên Firestore:', error);
        Alert.alert('Lỗi', 'Không thể cập nhật giỏ hàng. Vui lòng thử lại.');
      }
    }
  }, 500);

  useEffect(() => {
    updateCartInFirestore();
    return () => updateCartInFirestore.cancel(); // Hủy debounce khi component unmount
  }, [items, isAuthenticated, user]);

  // Kiểm tra số lượng tồn kho trước khi thanh toán
  const checkStockBeforeCheckout = async () => {
    try {
      const productIds = items.map((item) => item.product.id);
      if (productIds.length === 0) {
        return { isValid: false, message: 'Giỏ hàng trống.' };
      }

      const productsQuery = query(
        collection(db, 'products'),
        where('__name__', 'in', productIds)
      );
      const productsSnapshot = await getDocs(productsQuery);
      const productsData = productsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      for (const item of items) {
        const product = productsData.find((p) => p.id === item.product.id);
        if (!product || product.stock < item.quantity) {
          return {
            isValid: false,
            message: `Sản phẩm "${item.product.name}" chỉ còn ${product?.stock || 0} đơn vị trong kho.`,
          };
        }
      }
      return { isValid: true };
    } catch (error) {
      console.error('Lỗi khi kiểm tra tồn kho:', error);
      return { isValid: false, message: 'Có lỗi khi kiểm tra số lượng tồn kho.' };
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) {
      Alert.alert('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng trước.');
      return;
    }

    if (!isAuthenticated) {
      Alert.alert(
        'Yêu cầu đăng nhập',
        'Vui lòng đăng nhập để tiếp tục thanh toán.',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Đăng nhập', onPress: () => navigation.navigate('Login') },
        ]
      );
      return;
    }

    const stockCheck = await checkStockBeforeCheckout();
    if (!stockCheck.isValid) {
      Alert.alert('Lỗi tồn kho', stockCheck.message);
      return;
    }

    navigation.navigate('Checkout');
  };

  const handleClearCart = () => {
    if (items.length === 0) return;

    Alert.alert(
      'Xóa giỏ hàng',
      'Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi giỏ hàng?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          onPress: () => clearCart(),
          style: 'destructive',
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Header title="Giỏ hàng" showBackButton={false} showCartButton={false} />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Header
        title="Giỏ hàng"
        showBackButton={false}
        showCartButton={false}
        rightComponent={
          items.length > 0 ? (
            <TouchableOpacity style={styles.clearButton} onPress={handleClearCart}>
              <Text style={styles.clearButtonText}>Xóa</Text>
            </TouchableOpacity>
          ) : null
        }
      />
      {items.length > 0 ? (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => `${item.product.id}-${item.color || ''}-${item.size || ''}`}
            renderItem={({ item }) => <CartItem item={item} />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
          <View style={styles.footer}>
            <View style={styles.summaryContainer}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tạm tính</Text>
                <Text style={styles.summaryValue}>${getTotal().toFixed(2)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
                <Text style={styles.summaryValue}>$0.00</Text>
              </View>
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Tổng cộng</Text>
                <Text style={styles.totalValue}>${getTotal().toFixed(2)}</Text>
              </View>
            </View>
            <Button
              title="Tiến hành thanh toán"
              onPress={handleCheckout}
              variant="primary"
              size="large"
              fullWidth
            />
          </View>
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <ShoppingBag size={64} color={colors.gray[300]} />
          <Text style={styles.emptyTitle}>Giỏ hàng của bạn trống</Text>
          <Text style={styles.emptyText}>
            Có vẻ như bạn chưa thêm bất kỳ sản phẩm nào vào giỏ hàng.
          </Text>
          <Button
            title="Bắt đầu mua sắm"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
            variant="primary"
            style={styles.shopButton}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearButtonText: {
    color: colors.notification,
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  footer: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  summaryContainer: {
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.gray[500],
  },
  summaryValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray[500],
    textAlign: 'center',
    marginBottom: 24,
  },
  shopButton: {
    marginTop: 16,
  },
});