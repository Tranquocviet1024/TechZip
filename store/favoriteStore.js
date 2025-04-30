import { create } from 'zustand';
import { db, auth } from '../config/firebaseConfig';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  query, 
  where, 
  getDocs, 
  getDoc 
} from 'firebase/firestore';

export const useFavoriteStore = create((set, get) => ({
  favorites: [],
  isLoading: false,

  toggleFavorite: async (product) => {
    try {
      const userId = auth.currentUser?.uid;
      console.log('toggleFavorite - User ID:', userId);
      console.log('toggleFavorite - Product:', product);
      if (!userId) {
        throw new Error('Vui lòng đăng nhập để sử dụng tính năng này');
      }
      if (!product?.id || !product?.name || !product?.price || !product?.images?.length) {
        throw new Error('Thông tin sản phẩm không hợp lệ');
      }

      const favoriteId = `${userId}_${product.id}`;
      const favoriteRef = doc(db, 'wishlists', favoriteId);
      const favoriteDoc = await getDoc(favoriteRef);
      console.log('toggleFavorite - Doc exists:', favoriteDoc.exists());
      console.log('toggleFavorite - Doc data:', favoriteDoc.data());

      if (favoriteDoc.exists()) {
        const docData = favoriteDoc.data();
        if (docData.userId !== userId) {
          throw new Error('Không có quyền xóa mục yêu thích này');
        }
        await deleteDoc(favoriteRef);
        console.log('toggleFavorite - Deleted favorite');
        set(state => ({
          favorites: state.favorites.filter(item => item.id !== favoriteId)
        }));
        return false;
      } else {
        const favoriteData = {
          userId,
          productId: product.id,
          productName: product.name,
          productPrice: product.price,
          productImage: product.images[0],
          createdAt: new Date().toISOString()
        };
        console.log('toggleFavorite - Writing favorite:', favoriteData);
        await setDoc(favoriteRef, favoriteData);
        console.log('toggleFavorite - Wrote favorite');
        set(state => {
          // Loại bỏ mục trùng lặp trước khi thêm mới
          const filteredFavorites = state.favorites.filter(item => item.id !== favoriteId);
          return {
            favorites: [...filteredFavorites, { id: favoriteId, ...favoriteData }]
          };
        });
        return true;
      }
    } catch (error) {
      console.error('Lỗi thao tác yêu thích:', error);
      throw error;
    }
  },

  isFavorite: (productId) => {
    return get().favorites.some(item => item.productId === productId);
  },

  loadFavorites: async () => {
    try {
      const userId = auth.currentUser?.uid;
      console.log('loadFavorites - User ID:', userId);
      if (!userId) {
        console.log('loadFavorites - No user logged in');
        set({ favorites: [], isLoading: false });
        return;
      }

      set({ isLoading: true });

      // Kiểm tra trạng thái xác thực
      if (!auth.currentUser) {
        console.log('loadFavorites - User logged out before fetching');
        set({ favorites: [], isLoading: false });
        return;
      }

      const q = query(
        collection(db, 'wishlists'),
        where('userId', '==', userId)
      );

      const snapshot = await getDocs(q);
      const seenIds = new Set();
      const favorites = snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        .filter(item => {
          if (seenIds.has(item.id)) {
            console.warn(`Duplicate favorite ID found: ${item.id}`);
            return false;
          }
          seenIds.add(item.id);
          return true;
        });

      console.log('loadFavorites - Favorites:', favorites);
      set({
        favorites,
        isLoading: false
      });
    } catch (error) {
      console.error('Lỗi tải danh sách yêu thích:', error);
      set({ isLoading: false });
      console.log('Không thể tải danh sách yêu thích:', error.message);
    }
  },

  clearFavorites: () => {
    set({ favorites: [], isLoading: false });
    console.log('clearFavorites - Favorites cleared');
  }
}));