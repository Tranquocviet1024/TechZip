import { create } from 'zustand';
import { db } from '../config/firebaseConfig';
import { collection, addDoc, deleteDoc, doc, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { useUserStore } from './userStore';

export const useFavoriteStore = create((set, get) => ({
  favorites: [],

  setFavorites: (favorites) => set({ favorites }),

  toggleFavorite: async (product) => {
    const { user } = useUserStore.getState();
    if (!user) {
      throw new Error('Yêu cầu đăng nhập để thêm vào danh sách yêu thích.');
    }

    console.log('User ID từ useUserStore:', user.id);
    console.log('Product:', product);

    if (!product || !product.id || !product.name || !product.price || !product.images || !product.images.length) {
      console.log('Thông tin sản phẩm không hợp lệ:', product);
      throw new Error('Thông tin sản phẩm không hợp lệ.');
    }

    try {
      // Kiểm tra các tài liệu trùng lặp trong Firestore
      const q = query(
        collection(db, 'wishlists'),
        where('userId', '==', user.id),
        where('productId', '==', product.id)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // Xóa tất cả tài liệu trùng lặp
        console.log('Tìm thấy tài liệu trùng lặp, xóa:', querySnapshot.docs.map(doc => doc.id));
        for (const docSnapshot of querySnapshot.docs) {
          await deleteDoc(doc(db, 'wishlists', docSnapshot.id));
        }
        set((state) => ({
          favorites: state.favorites.filter((item) => item.productId !== product.id),
        }));
      } else {
        // Thêm tài liệu mới
        console.log('Thêm wishlist document:', { userId: user.id, productId: product.id });
        const docRef = await addDoc(collection(db, 'wishlists'), {
          userId: user.id,
          productId: product.id,
          productName: product.name,
          productPrice: product.price,
          productImage: product.images[0],
          createdAt: new Date(),
        });
        set((state) => ({
          favorites: [
            ...state.favorites,
            {
              id: docRef.id,
              userId: user.id,
              productId: product.id,
              productName: product.name,
              productPrice: product.price,
              productImage: product.images[0],
            },
          ],
        }));
      }
    } catch (error) {
      console.error('Lỗi khi thay đổi danh sách yêu thích:', error);
      throw error;
    }
  },

  isFavorite: (productId) => get().favorites.some((item) => item.productId === productId),
}));

useUserStore.subscribe((state) => {
  if (state.isAuthenticated && state.user) {
    console.log('Đồng bộ danh sách yêu thích cho user:', state.user.id);
    const q = query(collection(db, 'wishlists'), where('userId', '==', state.user.id));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const favorites = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        // Loại bỏ trùng lặp dựa trên id
        const uniqueFavorites = Array.from(
          new Map(favorites.map((item) => [item.id, item])).values()
        );
        console.log('Cập nhật favorites từ Firestore:', uniqueFavorites);
        useFavoriteStore.setState({ favorites: uniqueFavorites });
      },
      (error) => {
        console.error('Lỗi khi đồng bộ danh sách yêu thích:', error);
      }
    );
    return () => {
      console.log('Hủy đồng bộ danh sách yêu thích');
      unsubscribe();
    };
  } else {
    console.log('Người dùng chưa đăng nhập, xóa danh sách yêu thích');
    useFavoriteStore.setState({ favorites: [] });
  }
});