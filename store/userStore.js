import { create } from 'zustand';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from '../config/firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';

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
      email: firebaseUser.email || '',
      displayName: firebaseUser.displayName || '', // Đảm bảo không null
      avatar: firebaseUser.photoURL || 'https://via.placeholder.com/150',
      phone: '', // Thêm giá trị mặc định
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
      },
    };

    if (userDoc.exists()) {
      const docData = userDoc.data();
      userData = {
        ...userData,
        ...docData,
        displayName: docData.displayName || userData.displayName, // Ưu tiên Firestore
        avatar: docData.avatar || userData.avatar,
      };
    }

    // Kiểm tra dữ liệu trước khi lưu
    if (!userData.email || typeof userData.displayName !== 'string') {
      console.warn('Dữ liệu người dùng không hợp lệ:', userData);
      throw new Error('Dữ liệu người dùng không hợp lệ');
    }

    await setDoc(userDocRef, userData, { merge: true });
    set({ user: userData, isAuthenticated: true });
    console.log('Đăng nhập thành công:', { uid: firebaseUser.uid, email: firebaseUser.email });
  } catch (error) {
   
  }
},

  logout: async () => {
    try {
      console.log('Logging out user');
      await signOut(auth);
      set({ user: null, isAuthenticated: false });
      console.log('User logged out');
    } catch (error) {
      console.error('Lỗi đăng xuất:', error);
      throw error;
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
      console.log('Không thể tải thông tin người dùng:', error.message);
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
            console.log('Không thể cập nhật thông tin:', error.message);
          });
        return { user: updatedUser };
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      console.log('Không thể cập nhật thông tin:', error.message);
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
            console.log('Không thể cập nhật địa chỉ:', error.message);
          });
        return { user: updatedUser };
      });
    } catch (error) {
      console.error('Error updating address:', error);
      console.log('Không thể cập nhật địa chỉ:', error.message);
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
      console.log('Không thể cập nhật ảnh đại diện:', error.message);
    }
  },
}));

// Ngăn lặp lại onAuthStateChanged
let lastAuthState = null;
onAuthStateChanged(auth, (firebaseUser) => {
  const currentAuthState = firebaseUser ? { uid: firebaseUser.uid, email: firebaseUser.email } : null;
  if (JSON.stringify(currentAuthState) === JSON.stringify(lastAuthState)) {
    console.log('Auth state unchanged, skipping');
    return;
  }
  lastAuthState = currentAuthState;
  console.log('Auth state changed:', currentAuthState || 'No user');
  if (firebaseUser) {
    useUserStore.getState().login(firebaseUser);
  } else {
    useUserStore.getState().logout();
  }
});