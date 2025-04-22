import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage'; // Thêm Storage
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAhOxHMhUsJua0fjmA22DiA7qzFPG-oss0',
  authDomain: 'fluxstore-6a7b3.firebaseapp.com',
  projectId: 'fluxstore-6a7b3',
  storageBucket: 'fluxstore-6a7b3.firebasestorage.app',
  messagingSenderId: '301635623049',
  appId: '1:301635623049:web:a88045d6cba29c6e000e58',
  measurementId: 'G-QL0VTY4HPG',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

let analytics;
isSupported()
  .then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    } else {
      console.log('Firebase Analytics không được hỗ trợ trong môi trường này.');
    }
  })
  .catch((error) => {
    console.error('Lỗi khi kiểm tra hỗ trợ Analytics:', error);
  });

    const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
});

const db = getFirestore(app);
const storage = getStorage(app); // Khởi tạo Storage

export { app, analytics, auth, db, storage };