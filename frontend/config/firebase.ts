import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAtudy7T0ZvrUWtpuadGmXAafPqg_ckdpY",
  authDomain: "zunta-2a8a7.firebaseapp.com",
  projectId: "zunta-2a8a7",
  storageBucket: "zunta-2a8a7.appspot.com",
  messagingSenderId: "597535235899",
  appId: "1:597535235899:android:867c86180d5880525a211e"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
