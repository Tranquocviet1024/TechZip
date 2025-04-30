import { create } from 'zustand';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from '../config/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { Alert } from 'react-native';

export const useUserStore = create((set) => ({
  user: null,
  isAuthenticated: false,

  login: async (firebaseUser) => {
    try {
      if (!firebaseUser || !firebaseUser.uid) {
        throw new Error('Thông tin người dùng không hợp lệ');
      }
      console.log('Đăng nhập người dùng:', { uid: firebaseUser.uid, email: firebaseUser.email });

      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);
      let userData = {
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || '',
        avatar: firebaseUser.photoURL || '',
      };

      if (userDoc.exists()) {
        userData = { ...userData, ...userDoc.data() };
      }

      await setDoc(userDocRef, userData, { merge: true });

      set({ user: userData, isAuthenticated: true });
    } catch (error) {
      console.error('Lỗi khi đồng bộ người dùng lên Firestore:', error);
      Alert.alert('Lỗi', 'Không thể đồng bộ thông tin người dùng. Vui lòng thử lại.');
    }
  },

  logout: async () => {
    try {
      await auth.signOut();
      set({ user: null, isAuthenticated: false });
    } catch (error) {
      console.error('Lỗi khi đăng xuất:', error);
      Alert.alert('Lỗi', 'Không thể đăng xuất. Vui lòng thử lại.');
    }
  },

  fetchUser: async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        const userData = { id: userId, uid: userId, ...userDoc.data() };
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
        if (!state.user || !state.user.uid) {
          console.warn('Cannot update profile: User is not authenticated');
          return state;
        }
        const updatedUser = { ...state.user, ...userData };
        setDoc(doc(db, 'users', state.user.uid), updatedUser, { merge: true })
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
        if (!state.user || !state.user.uid) {
          console.warn('Cannot update address: User is not authenticated');
          return state;
        }
        const updatedUser = { ...state.user, address };
        setDoc(doc(db, 'users', state.user.uid), updatedUser, { merge: true })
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
        if (!state.user || !state.user.uid) {
          console.warn('Cannot update avatar: User is not authenticated');
          throw new Error('User not authenticated');
        }
        return state;
      });

      const state = useUserStore.getState();
      const userId = state.user.uid;

      const response = await fetch(imageUri);
      const blob = await response.blob();
      const storageRef = ref(storage, `avatars/${userId}`);
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);

      const updatedUser = { ...state.user, avatar: downloadURL };
      await setDoc(doc(db, 'users', userId), { avatar: downloadURL }, { merge: true });

      set({ user: updatedUser });
    } catch (error) {
      console.error('Error updating avatar:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật ảnh đại diện. Vui lòng thử lại.');
    }
  },
}));

// Debug trạng thái xác thực
onAuthStateChanged(auth, (firebaseUser) => {
  console.log('Auth state changed:', firebaseUser ? { uid: firebaseUser.uid, email: firebaseUser.email } : 'No user');
  if (firebaseUser) {
    useUserStore.getState().login(firebaseUser);
  } else {
    useUserStore.getState().logout();
  }
});