import { create } from 'zustand';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebaseConfig';
import { Alert } from 'react-native';

export const useUserStore = create((set) => ({
  user: null,
  isAuthenticated: false,

  login: async (user) => {
  try {
    console.log('Đăng nhập người dùng:', user); // Log gỡ lỗi
    set({ user, isAuthenticated: true });
    await setDoc(doc(db, 'users', user.id), user, { merge: true });
  } catch (error) {
    console.error('Lỗi khi đồng bộ người dùng lên Firestore:', error);
    Alert.alert('Lỗi', 'Không thể đồng bộ thông tin người dùng. Vui lòng thử lại.');
  }
},

  logout: () => {
    set({ user: null, isAuthenticated: false });
  },

  fetchUser: async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        set({ user: userData, isAuthenticated: true });
        return userData;
      } else {
        set({ user: null, isAuthenticated: false });
        throw new Error('User not found in Firestore');
      }
    } catch (error) {
      console.error('Error fetching user from Firestore:', error);
      set({ user: null, isAuthenticated: false });
      Alert.alert('Lỗi', 'Không thể tải thông tin người dùng. Vui lòng đăng nhập lại.');
      return null;
    }
  },

  updateProfile: async (userData) => {
    try {
      set((state) => {
        if (!state.user) {
          console.warn('Cannot update profile: User is not authenticated');
          return state;
        }
        const updatedUser = { ...state.user, ...userData };
        // Đồng bộ với Firestore
        setDoc(doc(db, 'users', state.user.id), updatedUser, { merge: true })
          .catch((error) => {
            console.error('Error syncing updated profile to Firestore:', error);
            Alert.alert('Lỗi', 'Không thể cập nhật thông tin. Vui lòng thử lại.');
          });
        return { user: updatedUser };
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật thông tin. Vui lòng thử lại.');
    }
  },

  updateAddress: async (address) => {
    try {
      set((state) => {
        if (!state.user) {
          console.warn('Cannot update address: User is not authenticated');
          return state;
        }
        const updatedUser = { ...state.user, address };
        // Đồng bộ với Firestore
        setDoc(doc(db, 'users', state.user.id), updatedUser, { merge: true })
          .catch((error) => {
            console.error('Error syncing updated address to Firestore:', error);
            Alert.alert('Lỗi', 'Không thể cập nhật địa chỉ. Vui lòng thử lại.');
          });
        return { user: updatedUser };
      });
    } catch (error) {
      console.error('Error updating address:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật địa chỉ. Vui lòng thử lại.');
    }
  },

  updateAvatar: async (imageUri) => {
    try {
      set((state) => {
        if (!state.user) {
          console.warn('Cannot update avatar: User is not authenticated');
          throw new Error('User not authenticated');
        }
        return state;
      });

      const state = useUserStore.getState();
      const userId = state.user.id;

      // Tải ảnh lên Firebase Storage
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const storageRef = ref(storage, `avatars/${userId}`);
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);

      // Cập nhật avatar trong Firestore
      const updatedUser = { ...state.user, avatar: downloadURL };
      await setDoc(doc(db, 'users', userId), { avatar: downloadURL }, { merge: true });

      // Cập nhật trạng thái trong store
      set({ user: updatedUser });
    } catch (error) {
      console.error('Error updating avatar:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật ảnh đại diện. Vui lòng thử lại.');
    }
  },
}));