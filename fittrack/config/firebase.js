import {
  initializeApp,
  getApp,
  getApps,
} from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyAOTe0X3pdlqxrPE-dV2wiyEUQGoPg4_9k",
  authDomain: "fittrack-5bde6.firebaseapp.com",
  projectId: "fittrack-5bde6",
  storageBucket: "fittrack-5bde6.firebasestorage.app",
  messagingSenderId: "83631895721",
  appId: "1:83631895721:web:5663b367e4d25cf6e8e5b8",
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const db = getFirestore(app);

export { auth, db };