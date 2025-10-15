// Firebase Configuration for Zunta App
import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyAtudy7T0ZvrUWtpuadGmXAafPqg_ckdpY",
  authDomain: "zunta-2a8a7.firebaseapp.com",
  projectId: "zunta-2a8a7",
  storageBucket: "zunta-2a8a7.appspot.com",
  messagingSenderId: "597535235899",
  appId: "1:597535235899:android:867c86180d5880525a211e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

// Initialize Storage
const storage = getStorage(app);

export { app, auth, db, storage };
