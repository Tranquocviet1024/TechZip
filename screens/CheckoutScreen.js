// screens/CheckoutScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Check, CreditCard } from 'lucide-react-native';
import { MapPin } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useCartStore } from '../store/cartStore';
import { useUserStore } from '../store/userStore';
import Button from '../components/Button';
import Header from '../components/Header';
import { doc, setDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';

export default function CheckoutScreen() {
  const navigation = useNavigation();
  const { items, getTotal, clearCart } = useCartStore();
  const { user, isAuthenticated, updateAddress, updateProfile } = useUserStore();

  const [paymentMethod, setPaymentMethod] = useState('creditCard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  const [addressForm, setAddressForm] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || '',
    phone: user?.phone || '',
  });

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Yêu cầu đăng nhập',
        'Vui lòng đăng nhập để hoàn tất mua hàng.',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Đăng nhập', onPress: () => navigation.navigate('Login') },
        ]
      );
      return;
    }

    if (items.length === 0) {
      Alert.alert('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi đặt hàng.');
      return;
    }

    if (!user?.address?.street) {
      Alert.alert('Lỗi', 'Vui lòng thêm địa chỉ giao hàng.');
      return;
    }

    setIsProcessing(true);

    try {
      // Tạo đơn hàng trong Firestore
      await addDoc(collection(db, 'orders'), {
        userId: user.id,
        orderItems: items.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
          color: item.color || '',
          size: item.size || '',
        })),
        shippingAddress: user.address,
        paymentMethod,
        totalPrice: getTotal() + getTotal() * 0.1, // Bao gồm thuế
        isPaid: false,
        isDelivered: false,
        createdAt: new Date(),
      });

      // Xóa giỏ hàng
      clearCart();

      Alert.alert(
        'Đặt hàng thành công',
        'Cảm ơn bạn đã mua hàng! Đơn hàng của bạn đã được đặt thành công.',
        [
          { text: 'OK', onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }) },
        ]
      );
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể đặt hàng. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddressChange = (field, value) => {
    setAddressForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveAddress = async () => {
    if (
      !addressForm.street ||
      !addressForm.city ||
      !addressForm.state ||
      !addressForm.zipCode ||
      !addressForm.country ||
      !addressForm.phone
    ) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin địa chỉ.');
      return;
    }

    try {
      const address = {
        street: addressForm.street,
        city: addressForm.city,
        state: addressForm.state,
        zipCode: addressForm.zipCode,
        country: addressForm.country,
      };

      // Cập nhật địa chỉ vào Firestore
      await setDoc(doc(db, 'users', user.id), { address, phone: addressForm.phone }, { merge: true });

      // Cập nhật userStore
      updateAddress(address);
      updateProfile({ phone: addressForm.phone });

      setIsEditingAddress(false);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật địa chỉ. Vui lòng thử lại.');
    }
  };

  const handleCancelEdit = () => {
    setAddressForm({
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      zipCode: user?.address?.zipCode || '',
      country: user?.address?.country || '',
      phone: user?.phone || '',
    });
    setIsEditingAddress(false);
  };

  function PaymentMethodOption({ id, title, icon, description }) {
    return (
      <TouchableOpacity
        style={[
          styles.paymentMethodOption,
          paymentMethod === id && styles.selectedPaymentMethod,
        ]}
        onPress={() => setPaymentMethod(id)}
      >
        <View style={styles.paymentMethodLeft}>
          {icon}
          <View style={styles.paymentMethodInfo}>
            <Text style={styles.paymentMethodTitle}>{title}</Text>
            <Text style={styles.paymentMethodDescription}>{description}</Text>
          </View>
        </View>

        <View
          style={[
            styles.radioButton,
            paymentMethod === id && styles.radioButtonSelected,
          ]}
        >
          {paymentMethod === id && <Check size={12} color={colors.white} />}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <Header title="Thanh toán" showBackButton />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Địa chỉ giao hàng */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Địa chỉ giao hàng</Text>
            {isAuthenticated && user?.address?.street && !isEditingAddress && (
              <TouchableOpacity onPress={() => setIsEditingAddress(true)}>
                <Text style={styles.changeText}>Thay đổi</Text>
              </TouchableOpacity>
            )}
          </View>

          {isAuthenticated && (isEditingAddress || !user?.address?.street) ? (
            <View style={styles.addressForm}>
              <TextInput
                style={styles.input}
                placeholder="Đường"
                value={addressForm.street}
                onChangeText={(text) => handleAddressChange('street', text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Thành phố"
                value={addressForm.city}
                onChangeText={(text) => handleAddressChange('city', text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Tỉnh/Thành"
                value={addressForm.state}
                onChangeText={(text) => handleAddressChange('state', text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Mã bưu điện"
                value={addressForm.zipCode}
                onChangeText={(text) => handleAddressChange('zipCode', text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Quốc gia"
                value={addressForm.country}
                onChangeText={(text) => handleAddressChange('country', text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Số điện thoại"
                value={addressForm.phone}
                onChangeText={(text) => handleAddressChange('phone', text)}
                keyboardType="phone-pad"
              />
              <View style={styles.formActions}>
                <Button
                  title="Hủy"
                  onPress={handleCancelEdit}
                  variant="outline"
                  style={styles.cancelButton}
                />
                <Button
                  title="Lưu"
                  onPress={handleSaveAddress}
                  variant="primary"
                  style={styles.saveButton}
                />
              </View>
            </View>
          ) : isAuthenticated && user?.address?.street ? (
            <View style={styles.addressContainer}>
              <MapPin size={20} color={colors.primary} />
              <View style={styles.addressInfo}>
                <Text style={styles.addressName}>{user.name}</Text>
                <Text style={styles.addressText}>
                  {user.address.street}, {user.address.city}, {user.address.state}{' '}
                  {user.address.zipCode}
                </Text>
                <Text style={styles.addressText}>{user.address.country}</Text>
                <Text style={styles.addressText}>{user.phone}</Text>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addAddressButton}
              onPress={() => {
                if (!isAuthenticated) {
                  Alert.alert(
                    'Yêu cầu đăng nhập',
                    'Vui lòng đăng nhập để thêm địa chỉ.',
                    [
                      { text: 'Hủy', style: 'cancel' },
                      { text: 'Đăng nhập', onPress: () => navigation.navigate('Login') },
                    ]
                  );
                } else {
                  setIsEditingAddress(true);
                }
              }}
            >
              <Text style={styles.addAddressText}>+ Thêm địa chỉ</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tóm tắt đơn hàng */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tóm tắt đơn hàng</Text>

          {items.length > 0 ? (
            items.map((item) => (
              <View key={item.product.id} style={styles.orderItem}>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName} numberOfLines={1}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.orderItemDetails}>
                    Số lượng: {item.quantity}
                    {item.color && `, Màu: ${item.color}`}
                    {item.size && `, Kích thước: ${item.size}`}
                  </Text>
                </View>
                <Text style={styles.orderItemPrice}>
                  ${(item.product.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyCartText}>Giỏ hàng của bạn đang trống.</Text>
          )}

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tạm tính</Text>
            <Text style={styles.summaryValue}>${getTotal().toFixed(2)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
            <Text style={styles.summaryValue}>$0.00</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Thuế</Text>
            <Text style={styles.summaryValue}>${(getTotal() * 0.1).toFixed(2)}</Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Tổng cộng</Text>
            <Text style={styles.totalValue}>
              ${(getTotal() + getTotal() * 0.1).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Phương thức thanh toán */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>

          <PaymentMethodOption
            id="creditCard"
            title="Thẻ tín dụng"
            description="Thanh toán bằng Visa, Mastercard, v.v."
            icon={<CreditCard size={20} color={colors.primary} />}
          />

          <PaymentMethodOption
            id="paypal"
            title="PayPal"
            description="Thanh toán bằng tài khoản PayPal"
            icon={<Text style={{ fontSize: 20, color: colors.primary }}>💳</Text>}
          />

          <PaymentMethodOption
            id="applePay"
            title="Apple Pay"
            description="Thanh toán bằng Apple Pay"
            icon={<Text style={{ fontSize: 20, color: colors.primary }}>🍏</Text>}
          />
        </View>
      </ScrollView>

      {/* Hành động dưới cùng */}
      <View style={styles.bottomActions}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>Tổng cộng</Text>
          <Text style={styles.totalAmount}>
            ${(getTotal() + getTotal() * 0.1).toFixed(2)}
          </Text>
        </View>

        <Button
          title="Đặt hàng"
          onPress={handlePlaceOrder}
          variant="primary"
          size="large"
          loading={isProcessing}
          disabled={items.length === 0 || isProcessing}
          style={styles.placeOrderButton}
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
  section: {
    backgroundColor: colors.white,
    marginBottom: 16,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  changeText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressInfo: {
    flex: 1,
    marginLeft: 12,
  },
  addressName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: colors.gray[500],
    marginBottom: 2,
  },
  addAddressButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addAddressText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
  },
  addressForm: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    color: colors.text,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  orderItemInfo: {
    flex: 1,
    marginRight: 16,
  },
  orderItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  orderItemDetails: {
    fontSize: 14,
    color: colors.gray[500],
  },
  orderItemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray[100],
    marginVertical: 16,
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
  emptyCartText: {
    fontSize: 16,
    color: colors.gray[500],
    textAlign: 'center',
    marginVertical: 16,
  },
  paymentMethodOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  selectedPaymentMethod: {
    borderColor: colors.primary,
    backgroundColor: colors.gray[100],
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodInfo: {
    marginLeft: 12,
  },
  paymentMethodTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  paymentMethodDescription: {
    fontSize: 14,
    color: colors.gray[500],
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  bottomActions: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalText: {
    fontSize: 16,
    color: colors.gray[500],
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  placeOrderButton: {
    width: '100%',
  },
});