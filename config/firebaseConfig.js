import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAhOxHMhUsJua0fjmA22DiA7qzFPG-oss0',
  authDomain: 'fluxstore-6a7b3.firebaseapp.com',
  projectId: 'fluxstore-6a7b3',
  storageBucket: 'fluxstore-6a7b3.appspot.com',
  messagingSenderId: '301635623049',
  appId: '1:301635623049:web:a88045d6cba29c6e000e58',
  measurementId: 'G-QL0VTY4HPG',
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth with persistence
let auth;
try {
  auth = getAuth(app);
} catch (error) {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

// Initialize other services
const db = getFirestore(app);
const storage = getStorage(app);

// Initialize Analytics
let analytics = null;
const initializeAnalytics = async () => {
  try {
    if (await isSupported()) {
      analytics = getAnalytics(app);
    }
  } catch (error) {
    console.error('Analytics initialization error:', error);
  }
};

initializeAnalytics();

export { app, auth, db, storage, analytics };