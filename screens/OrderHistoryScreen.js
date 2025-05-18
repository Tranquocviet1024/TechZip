import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import { useUserStore } from '../store/userStore';
import { colors } from '../constants/colors';
import Header from '../components/Header';
import { format } from 'date-fns';

function OrderHistoryScreen() {
  const navigation = useNavigation();
  const { user } = useUserStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.uid) {
      console.log('No user UID, skipping fetchOrders');
      return;
    }
    console.log('Fetching orders for user:', user.uid);
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const ordersQuery = query(
        collection(db, 'orders'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(ordersQuery);
      const ordersData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      console.log('Fetched orders:', JSON.stringify(ordersData, null, 2));
      setOrders(ordersData);
    } catch (error) {
      console.error('Lỗi khi lấy đơn hàng:', error);
      alert('Không thể tải lịch sử đơn hàng: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderOrderItem = ({ item }) => {
    // Add date validation and formatting
    const getFormattedDate = (timestamp) => {
      try {
        // Handle Firestore Timestamp
        const date = timestamp?.toDate?.() || new Date(timestamp);
        return format(date, 'dd/MM/yyyy HH:mm');
      } catch (error) {
        console.log('Invalid date:', timestamp);
        return 'Không có ngày';
      }
    };

    const formattedDate = getFormattedDate(item.createdAt);
    const statusText = 'Đã thanh toán';

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => {
          if (item && item.id) {
            navigation.navigate('OrderDetail', { order: item });
          } else {
            console.warn('Dữ liệu đơn hàng không hợp lệ:', item);
            alert('Không thể xem chi tiết đơn hàng này.');
          }
        }}
        disabled={loading}
      >
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>Mã đơn hàng: {item.id}</Text>
          <Text
            style={[
              styles.status,
              {
                color: item.isDelivered
                  ? colors.success
                  : item.isPaid
                  ? colors.primary
                  : colors.warning,
              },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {statusText}
          </Text>
        </View>
        <Text style={styles.orderDate}>Ngày đặt: {formattedDate}</Text>
        <Text style={styles.orderTotal}>
          Tổng tiền: ${(item.totalPrice || 0).toFixed(2)}
        </Text>
        <Text style={styles.orderItems}>
          Sản phẩm: {(item.orderItems || []).map((product) => product.name).join(', ')}
        </Text>
        <Text style={styles.paymentMethod}>
          Thanh toán: {item.paymentMethod === 'creditCard' ? 'Thẻ tín dụng' : item.paymentMethod || 'Không xác định'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Header title="Lịch sử mua hàng" showBackButton />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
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
  list: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderRadius: 12, // Softer corners
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8, // Add spacing between elements
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1, // Allow orderId to take available space
  },
  status: {
    fontSize: 14,
    fontWeight: '500',
    paddingHorizontal: 8, // Add padding for better spacing
    paddingVertical: 4,
    borderRadius: 4, // Rounded background
    backgroundColor: colors.gray[100], // Subtle background
    maxWidth: 120, // Limit width to prevent edge overflow
    textAlign: 'center', // Center text
  },
  orderDate: {
    fontSize: 14,
    color: colors.gray[600],
    marginBottom: 8,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 8,
  },
  orderItems: {
    fontSize: 14,
    color: colors.gray[600],
    marginBottom: 8,
  },
  paymentMethod: {
    fontSize: 14,
    color: colors.gray[600],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: colors.text,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray[600],
  },
});

export default OrderHistoryScreen;