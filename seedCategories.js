// seedCategories.js
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAhOxHMhUsJua0fjmA22DiA7qzFPG-oss0",
  authDomain: "fluxstore-6a7b3.firebaseapp.com",
  projectId: "fluxstore-6a7b3",
  storageBucket: "fluxstore-6a7b3.firebasestorage.app",
  messagingSenderId: "301635623049",
  appId: "1:301635623049:web:a88045d6cba29c6e000e58",
  measurementId: "G-QL0VTY4HPG",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const categories = [
  {
    id: '1',
    name: 'Audio',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '2',
    name: 'Phones',
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '3',
    name: 'Wearables',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '4',
    name: 'Computers',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '5',
    name: 'Tablets',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
  },
  {
    id: '6',
    name: 'Smart Home',
    image: 'https://images.unsplash.com/photo-1558002038-1055e2e28ed1?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
  },
];

const seedCategories = async () => {
  try {
    for (const category of categories) {
      await setDoc(doc(db, 'categories', category.id), category);
      console.log(`Added category: ${category.name}`);
    }
    console.log('All categories have been added successfully!');
  } catch (error) {
    console.error('Error adding categories:', error);
  }
};

seedCategories();