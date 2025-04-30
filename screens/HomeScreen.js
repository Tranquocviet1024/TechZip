import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  FlatList,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Bell } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { db } from '../config/firebaseConfig';
import { collection, getDocs, query, where } from 'firebase/firestore';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import SearchBar from '../components/SearchBar';
import { useFavoriteStore } from '../store/favoriteStore';

const { width } = Dimensions.get('window');

function HomeScreen() {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const flatListRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newProducts, setNewProducts] = useState([]);
  const [popularProducts, setPopularProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const favorites = useFavoriteStore(state => state.favorites);
  const loadFavorites = useFavoriteStore(state => state.loadFavorites);

  const banners = [
    {
      uri: 'https://images.unsplash.com/photo-1607082349566-187342175e2f',
      title: 'Khuyến mãi mùa hè',
      subtitle: 'Giảm giá đến 50%',
    },
    {
      uri: 'https://i.pinimg.com/236x/a0/d8/10/a0d810474c309edd22329b760280a303.jpg',
      title: 'Công nghệ mới',
      subtitle: 'Khám phá sản phẩm mới nhất',
    },
    {
      uri: 'https://i.pinimg.com/736x/08/21/93/082193c802f9a0dbf1f94f96f6a240bc.jpg',
      title: 'Ưu đãi đặc biệt',
      subtitle: 'Mua sắm hôm nay, tiết kiệm lớn',
    },
  ];

  // Gọi loadFavorites khi khởi tạo
  useEffect(() => {
    loadFavorites();
    console.log('HomeScreen called loadFavorites');
  }, [loadFavorites]);

  useEffect(() => {
    console.log('HomeScreen favorites updated:', favorites);
  }, [favorites]);

  // Tự động chuyển banner
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % banners.length;
        if (flatListRef.current) {
          flatListRef.current.scrollToIndex({ index: nextIndex, animated: true });
        }
        return nextIndex;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Lấy dữ liệu từ Firestore
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Lấy danh mục
        const categoriesSnapshot = await getDocs(collection(db, 'categories'));
        const categoriesData = categoriesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCategories(categoriesData);

        // Lấy sản phẩm nổi bật
        const featuredQuery = query(collection(db, 'products'), where('isFeatured', '==', true));
        const featuredSnapshot = await getDocs(featuredQuery);
        const featuredData = featuredSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        console.log('Featured products:', featuredData);
        setFeaturedProducts(featuredData);

        // Lấy sản phẩm mới
        const newQuery = query(collection(db, 'products'), where('isNew', '==', true));
        const newSnapshot = await getDocs(newQuery);
        const newData = newSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        console.log('New products:', newData);
        setNewProducts(newData);

        // Lấy sản phẩm phổ biến
        const popularQuery = query(collection(db, 'products'), where('isPopular', '==', true));
        const popularSnapshot = await getDocs(popularQuery);
        const popularData = popularSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        console.log('Popular products:', popularData);
        setPopularProducts(popularData);
      } catch (error) {
        console.error('Error fetching data from Firestore:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('Search', { q: searchQuery });
    }
  };

  const handleSeeAllPress = (category) => {
    navigation.navigate('Categories', { filter: category });
  };

  const renderBannerItem = ({ item }) => (
    <View style={styles.bannerContainer}>
      <Image
        source={{ uri: item.uri }}
        style={styles.bannerImage}
        resizeMode="cover"
      />
      <View style={styles.bannerOverlay}>
        <Text style={styles.bannerTitle}>{item.title}</Text>
        <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
        <TouchableOpacity style={styles.bannerButton}>
          <Text style={styles.bannerButtonText}>Mua ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.noDataText}>Đang tải...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Xin chào,</Text>
            <Text style={styles.username}>Chào mừng đến với eMarket</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Bell size={24} color={colors.text} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmit={handleSearch}
          style={styles.searchBar}
        />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Banner Carousel */}
        <View style={styles.bannerWrapper}>
          <FlatList
            ref={flatListRef}
            data={banners}
            renderItem={renderBannerItem}
            keyExtractor={(item, index) => `banner-${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScrollToIndexFailed={() => {}}
          />
          <View style={styles.bannerDots}>
            {banners.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  currentBannerIndex === index ? styles.activeDot : styles.inactiveDot,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Danh mục */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Danh mục</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {categories.length > 0 ? (
              categories.map((category) => (
                <CategoryCard key={category.id} category={category} size="small" />
              ))
            ) : (
              <Text style={styles.noDataText}>Không có danh mục nào</Text>
            )}
          </ScrollView>
        </View>

        {/* Sản phẩm nổi bật */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sản phẩm nổi bật</Text>
            <TouchableOpacity onPress={() => handleSeeAllPress('featured')}>
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.productsContainer}
          >
            {featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} size="medium" />
              ))
            ) : (
              <Text style={styles.noDataText}>Không có sản phẩm nổi bật</Text>
            )}
          </ScrollView>
        </View>

        {/* Sản phẩm mới */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sản phẩm mới</Text>
            <TouchableOpacity onPress={() => handleSeeAllPress('new')}>
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.productsContainer}
          >
            {newProducts.length > 0 ? (
              newProducts.map((product) => (
                <ProductCard key={product.id} product={product} size="medium" />
              ))
            ) : (
              <Text style={styles.noDataText}>Không có sản phẩm mới</Text>
            )}
          </ScrollView>
        </View>

        {/* Sản phẩm phổ biến */}
        <View style={[styles.sectionContainer, styles.lastSection]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sản phẩm phổ biến</Text>
            <TouchableOpacity onPress={() => handleSeeAllPress('popular')}>
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.popularProductsGrid}>
            {popularProducts.length > 0 ? (
              popularProducts.map((product) => (
                <View key={product.id} style={styles.productCardContainer}>
                  <ProductCard product={product} size="medium" />
                </View>
              ))
            ) : (
              <Text style={styles.noDataText}>Không có sản phẩm phổ biến</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Giữ styles như cũ (đã cung cấp)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: StatusBar.currentHeight || 0,
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: colors.background,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 14,
    color: colors.gray[500],
  },
  username: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.notification,
    borderWidth: 1,
    borderColor: colors.white,
  },
  searchBar: {
    backgroundColor: colors.gray[50],
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 12,
    height: 50,
  },
  scrollView: {
    flex: 1,
  },
  bannerWrapper: {
    marginTop: 16,
    marginHorizontal: 16,
  },
  bannerContainer: {
    width: width - 32,
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 16,
    justifyContent: 'center',
  },
  bannerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 8,
  },
  bannerSubtitle: {
    fontSize: 16,
    color: colors.white,
    marginBottom: 16,
  },
  bannerButton: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  bannerButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  bannerDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 12,
    width: '100%',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: colors.white,
  },
  inactiveDot: {
    backgroundColor: colors.gray[400],
  },
  sectionContainer: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  seeAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  productsContainer: {
    paddingHorizontal: 16,
    gap: 16,
  },
  popularProductsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  productCardContainer: {
    width: (width - 48) / 2,
    marginBottom: 12,
  },
  lastSection: {
    paddingBottom: 32,
  },
  noDataText: {
    paddingHorizontal: 16,
    fontSize: 14,
    color: colors.gray[500],
    textAlign: 'center',
  },
});

export default HomeScreen;