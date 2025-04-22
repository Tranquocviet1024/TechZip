import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { db } from '../config/firebaseConfig';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { useFavoriteStore } from '../store/favoriteStore';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import Header from '../components/Header';

export default function SearchScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { q = '' } = route.params || {};
  const [searchQuery, setSearchQuery] = useState(q);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toggleFavorite, isFavorite } = useFavoriteStore();

  // Lấy dữ liệu sản phẩm từ Firestore
  useEffect(() => {
    const q = query(collection(db, 'products'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const productsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProducts(productsData);
        setLoading(false);
      },
      (error) => {
        console.error('Lỗi khi lấy sản phẩm từ Firestore:', error);
        setError('Không thể tải sản phẩm. Vui lòng thử lại.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Lọc sản phẩm dựa trên searchQuery
  useEffect(() => {
    const filtered = products.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [searchQuery, products]);

  const handleSearch = () => {
    // Tìm kiếm được xử lý tự động qua useEffect
  };

  const handleClear = () => {
    setSearchQuery('');
  };

  const handleProductPress = (productId) => {
    navigation.navigate('ProductDetail', { id: productId });
  };

  const handleFavoritePress = async (product) => {
    try {
      await toggleFavorite(product);
      const isNowFavorite = !isFavorite(product.id);
      Alert.alert(
        'Thành công',
        isNowFavorite
          ? 'Đã thêm sản phẩm vào danh sách yêu thích.'
          : 'Đã xóa sản phẩm khỏi danh sách yêu thích.'
      );
    } catch (error) {
      console.error('Lỗi khi thay đổi danh sách yêu thích:', error);
      Alert.alert(
        'Lỗi',
        error.message === 'Yêu cầu đăng nhập để thêm vào danh sách yêu thích.'
          ? 'Vui lòng đăng nhập để thêm vào danh sách yêu thích.'
          : 'Không thể thay đổi danh sách yêu thích.'
      );
      if (error.message === 'Yêu cầu đăng nhập để thêm vào danh sách yêu thích.') {
        navigation.navigate('Login');
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Header showBackButton title="Tìm kiếm" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Đang tải sản phẩm...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Header showBackButton title="Tìm kiếm" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setLoading(true);
              setError(null);
            }}
          >
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Header showBackButton title="Tìm kiếm" />

      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={handleClear}
          onSubmit={handleSearch}
          placeholder="Tìm kiếm sản phẩm..."
          autoFocus={true}
          style={styles.searchBar}
        />
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleProductPress(item.id)}>
            <ProductCard
              product={item}
              size="medium"
              isFavorite={isFavorite(item.id)}
              onFavoritePress={() => handleFavoritePress(item)}
            />
          </TouchableOpacity>
        )}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'Không tìm thấy sản phẩm' : 'Tìm kiếm sản phẩm'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery
                ? `Không có sản phẩm nào khớp với "${searchQuery}"`
                : 'Nhập từ khóa để tìm kiếm sản phẩm bạn muốn'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchBar: {
    backgroundColor: colors.gray[50],
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 12,
    height: 50,
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
    minHeight: 300,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: colors.gray[500],
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    color: colors.notification,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    color: colors.white,
    fontWeight: '500',
  },
});