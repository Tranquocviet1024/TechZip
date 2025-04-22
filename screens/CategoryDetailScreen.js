import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Filter, SlidersHorizontal } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { db } from '../config/firebaseConfig'; // Import Firestore
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore'; // Firestore methods
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import Header from '../components/Header';

export default function CategoryDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = route.params; // Lấy id từ route.params
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lấy danh mục và sản phẩm từ Firestore
  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoryDoc = await getDoc(doc(db, 'categories', id));
        if (categoryDoc.exists()) {
          const categoryData = { id: categoryDoc.id, ...categoryDoc.data() };
          setCategory(categoryData);
  
          const productsQuery = query(
            collection(db, 'products'),
            where('category', '==', categoryData.name)
          );
          const productsSnapshot = await getDocs(productsQuery);
          const productsData = productsSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          // Lọc các sản phẩm hợp lệ
          const validProducts = productsData.filter(
            (product) =>
              product.id &&
              product.name &&
              product.price &&
              product.images &&
              product.images.length > 0
          );
          console.log('Sản phẩm hợp lệ:', validProducts); // Log gỡ lỗi
          setProducts(validProducts);
          setFilteredProducts(validProducts);
        } else {
          setCategory(null);
        }
      } catch (error) {
        console.error('Lỗi khi lấy dữ liệu từ Firestore:', error);
        Alert.alert('Lỗi', 'Không thể tải danh mục hoặc sản phẩm. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };
  
    fetchData();
  }, [id]);

  // Lọc sản phẩm dựa trên searchQuery
  useEffect(() => {
    const filtered = products.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [searchQuery, products]);

  const handleSearch = () => {
    // Search is already handled by filtering the products
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Header showBackButton title="Loading..." />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!category) {
    return (
      <SafeAreaView style={styles.container}>
        <Header showBackButton title="Category Not Found" />
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>Category not found</Text>
          <TouchableOpacity
            style={styles.goBackButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <Header showBackButton title={category.name} />

      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmit={handleSearch}
          placeholder={`Search in ${category.name}...`}
          style={styles.searchBar}
        />

        <TouchableOpacity style={styles.filterButton}>
          <SlidersHorizontal size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProductCard product={item} size="medium" />
        )}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No products found</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchBar: {
    flex: 1,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray[500],
    textAlign: 'center',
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
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  goBackText: {
    color: colors.white,
    fontWeight: '600',
  },
});