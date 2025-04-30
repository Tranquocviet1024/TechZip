import { create } from 'zustand';
import { auth, db } from '../config/firebaseConfig';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useUserStore } from './userStore';
import { Alert } from 'react-native';
import debounce from 'lodash/debounce';

export const useCartStore = create((set, get) => ({
  items: [],
  isLoading: false,
  isUpdating: false,

  addItem: async (product, quantity = 1, color, size) => {
    try {
      if (get().isUpdating) {
        console.log('Đang cập nhật giỏ hàng, bỏ qua addItem');
        return false;
      }
  
      const { user, isAuthenticated } = useUserStore.getState();
      if (!isAuthenticated || !user?.id) {
        throw new Error('Vui lòng đăng nhập để thêm vào giỏ hàng');
      }
  
      if (!product?.id || typeof product.price !== 'number' || !product.name || !product.image) {
        console.error('Sản phẩm không hợp lệ:', product);
        throw new Error('Thông tin sản phẩm không hợp lệ');
      }
  
      set({ isUpdating: true });
  
      const items = get().items;
      const existingItemIndex = items.findIndex(
        item =>
          item.product.id === product.id &&
          item.color === (color || null) &&
          item.size === (size || null)
      );
  
      console.log('addItem:', { productId: product.id, quantity, color, size, existingItemIndex });
  
      let updatedItems;
      if (existingItemIndex !== -1) {
        updatedItems = [...items];
        updatedItems[existingItemIndex].quantity += quantity;
        console.log('Tăng quantity:', updatedItems[existingItemIndex].quantity);
      } else {
        updatedItems = [
          ...items,
          {
            product: {
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image || '' // Lưu string thay vì array
            },
            quantity,
            color: color || null,
            size: size || null
          }
        ];
        console.log('Thêm sản phẩm mới:', product.id);
      }
  
      const cartRef = doc(db, 'carts', user.id);
      const cartData = {
        items: updatedItems.map(item => ({
          product: {
            id: item.product.id,
            name: item.product.name,
            price: Number(item.product.price),
            image: item.product.image || '' // Lưu string
          },
          quantity: item.quantity,
          color: item.color || null,
          size: item.size || null
        })),
        userId: user.id,
        updatedAt: new Date().toISOString()
      };
  
      console.log('Cập nhật giỏ hàng lên Firestore:', cartData.items);
      await setDoc(cartRef, cartData, { merge: true });
  
      set({ items: updatedItems, isUpdating: false });
      return true;
  
    } catch (error) {
      console.error('Lỗi khi thêm vào giỏ hàng:', error);
      set({ isUpdating: false });
      Alert.alert('Lỗi', error.message || 'Không thể thêm vào giỏ hàng');
      throw error;
    }
  },

  removeItem: async (productId) => {
    try {
      if (get().isUpdating) {
        console.log('Đang cập nhật giỏ hàng, bỏ qua removeItem');
        return;
      }

      const { user, isAuthenticated } = useUserStore.getState();
      if (!isAuthenticated || !user?.id) {
        throw new Error('Vui lòng đăng nhập để xóa sản phẩm');
      }

      set({ isUpdating: true });

      const updatedItems = get().items.filter(
        item => item.product.id !== productId
      );

      const cartRef = doc(db, 'carts', user.id);
      const cartData = {
        items: updatedItems.map(item => ({
          product: {
            id: item.product.id,
            name: item.product.name,
            price: Number(item.product.price),
            images: item.product.images || []
          },
          quantity: item.quantity,
          color: item.color || null,
          size: item.size || null
        })),
        userId: user.id,
        updatedAt: new Date().toISOString()
      };

      console.log('Cập nhật giỏ hàng lên Firestore:', cartData.items);
      await setDoc(cartRef, cartData, { merge: true });

      set({ items: updatedItems, isUpdating: false });

    } catch (error) {
      console.error('Lỗi khi xóa sản phẩm khỏi giỏ hàng:', error);
      set({ isUpdating: false });
      Alert.alert('Lỗi', 'Không thể xóa sản phẩm khỏi giỏ hàng');
      throw error;
    }
  },

  updateQuantity: async (productId, quantity) => {
    try {
      if (get().isUpdating) {
        console.log('Đang cập nhật giỏ hàng, bỏ qua updateQuantity');
        return;
      }

      const { user, isAuthenticated } = useUserStore.getState();
      if (!isAuthenticated || !user?.id) {
        throw new Error('Vui lòng đăng nhập để cập nhật số lượng');
      }
      if (quantity < 1) return;

      set({ isUpdating: true });

      const updatedItems = get().items.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      );

      const cartRef = doc(db, 'carts', user.id);
      const cartData = {
        items: updatedItems.map(item => ({
          product: {
            id: item.product.id,
            name: item.product.name,
            price: Number(item.product.price),
            images: item.product.images || []
          },
          quantity: item.quantity,
          color: item.color || null,
          size: item.size || null
        })),
        userId: user.id,
        updatedAt: new Date().toISOString()
      };

      console.log('Cập nhật giỏ hàng lên Firestore:', cartData.items);
      await setDoc(cartRef, cartData, { merge: true });

      set({ items: updatedItems, isUpdating: false });

    } catch (error) {
      console.error('Lỗi khi cập nhật số lượng:', error);
      set({ isUpdating: false });
      Alert.alert('Lỗi', 'Không thể cập nhật số lượng');
      throw error;
    }
  },

  getTotal: () => {
    return get().items.reduce(
      (total, item) => total + (item.product.price * item.quantity || 0),
      0
    );
  },

  getItemCount: () => {
    return get().items.reduce(
      (count, item) => count + (item.quantity || 0), 
      0
    );
  },

  loadCart: async () => {
    try {
      const { user, isAuthenticated } = useUserStore.getState();
      if (!isAuthenticated || !user?.id) {
        console.log('Không thể tải giỏ hàng: user không hợp lệ hoặc chưa đăng nhập');
        set({ isLoading: false, items: [] });
        return;
      }
  
      set({ isLoading: true });
  
      const cartRef = doc(db, 'carts', user.id);
      const cartDoc = await getDoc(cartRef);
      if (cartDoc.exists()) {
        const cartData = cartDoc.data().items || [];
        const uniqueItems = Array.from(
          new Map(cartData.map(item => [item.product.id, item])).values()
        ).filter(
          item =>
            item.product &&
            item.product.id &&
            item.product.name &&
            typeof item.product.price === 'number' &&
            item.quantity > 0 &&
            typeof item.product.image === 'string' && // Kiểm tra image là string
            item.product.image
        );
  
        console.log('Đã tải giỏ hàng từ Firestore:', uniqueItems);
        uniqueItems.forEach(item => {
          console.log('Image cho sản phẩm', item.product.id, ':', item.product.image);
        });
  
        set({ items: uniqueItems, isLoading: false });
      } else {
        set({ items: [], isLoading: false });
        console.log('Giỏ hàng trống cho user:', user.id);
      }
    } catch (error) {
      console.error('Lỗi khi tải giỏ hàng:', error);
      set({ isLoading: false });
      Alert.alert('Lỗi', 'Không thể tải giỏ hàng');
      throw error;
    }
  },

  clearCart: async () => {
    try {
      if (get().isUpdating) {
        console.log('Đang cập nhật giỏ hàng, bỏ qua clearCart');
        return;
      }

      const { user, isAuthenticated } = useUserStore.getState();
      if (!isAuthenticated || !user?.id) {
        set({ items: [] });
        console.log('Xóa giỏ hàng local vì user không hợp lệ');
        return;
      }

      set({ isUpdating: true });

      const cartRef = doc(db, 'carts', user.id);
      await setDoc(cartRef, {
        items: [],
        userId: user.id,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      set({ items: [], isUpdating: false });
      console.log('Đã xóa giỏ hàng cho user:', user.id);

    } catch (error) {
      console.error('Lỗi khi xóa giỏ hàng:', error);
      set({ isUpdating: false });
      Alert.alert('Lỗi', 'Không thể xóa giỏ hàng');
      throw error;
    }
  },

  setItems: (newItems) => {
    set({ items: newItems });
  },
}));

// Gộp subscription
useUserStore.subscribe((state, prevState) => {
  const cartStore = useCartStore.getState();
  if (
    state.isAuthenticated &&
    state.user?.id &&
    (!prevState.isAuthenticated || !prevState.user?.id)
  ) {
    cartStore.loadCart();
    console.log('Loaded cart for user:', state.user.id);
  } else if (
    (!state.isAuthenticated || !state.user?.id) &&
    (prevState.isAuthenticated || prevState.user?.id)
  ) {
    cartStore.clearCart();
    console.log('Cleared cart');
  }
});