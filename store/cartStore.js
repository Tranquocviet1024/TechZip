import { create } from 'zustand';

export const useCartStore = create((set, get) => ({
  items: [],
  
  addItem: (product, quantity, color, size) => {
    if (!product || !product.id || !product.price) {
      console.log('Product không hợp lệ khi thêm vào giỏ hàng:', product); // Log gỡ lỗi
      Alert.alert('Lỗi', 'Thông tin sản phẩm không hợp lệ.');
      return;
    }
    const items = get().items;
    const existingItemIndex = items.findIndex(
      (item) =>
        item.product.id === product.id &&
        item.color === color &&
        item.size === size
    );
  
    if (existingItemIndex !== -1) {
      const updatedItems = [...items];
      updatedItems[existingItemIndex].quantity += quantity;
      set({ items: updatedItems });
    } else {
      set({ items: [...items, { product, quantity, color, size }] });
    }
  },
  
  removeItem: (productId) => {
    set({ items: get().items.filter((item) => item.product.id !== productId) });
  },
  
  updateQuantity: (productId, quantity) => {
    const items = get().items;
    const updatedItems = items.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    set({ items: updatedItems });
  },
  
  clearCart: () => {
    set({ items: [] });
  },
  
  getTotal: () => {
    return get().items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  },
  
  getItemCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0); 
  },
  
  setItems: (newItems) => {
    set({ items: newItems }); // Thêm hàm setItems
  },
}));