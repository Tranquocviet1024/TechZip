// updateProductsWithStock.js
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';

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

const productsStock = [
  { id: '1', stock: 50 }, // Wireless Headphones
  { id: '2', stock: 30 }, // Smartphone Pro
  { id: '3', stock: 40 }, // Smart Watch
  { id: '4', stock: 60 }, // Wireless Earbuds
  { id: '5', stock: 20 }, // Laptop Pro
  { id: '6', stock: 70 }, // Bluetooth Speaker
  { id: '7', stock: 25 }, // Tablet Pro
  { id: '8', stock: 35 }, // Smart Home Hub
];

const updateProducts = async () => {
  try {
    for (const product of productsStock) {
      await updateDoc(doc(db, 'products', product.id), { stock: product.stock });
      console.log(`Updated stock for product ID ${product.id}`);
    }
    console.log('All products have been updated with stock!');
  } catch (error) {
    console.error('Error updating products:', error);
  }
};

updateProducts();