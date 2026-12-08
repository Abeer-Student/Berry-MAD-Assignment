import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, Auth, initializeAuth } from "firebase/auth";
// @ts-ignore
import { getReactNativePersistence } from "@firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDrVENnxIbHDQtVujL1Ebs7MpOamx088E0",
  authDomain: "berry-b3a16.firebaseapp.com",
  projectId: "berry-b3a16",
  storageBucket: "berry-b3a16.firebasestorage.app",
  messagingSenderId: "1008660383697",
  appId: "1:1008660383697:web:7196b0aad625e4002182f0",
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Authentication with persistent storage
/** @type {import('firebase/auth').Auth} */
let auth : Auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  // Reuse existing Auth instance during reloads
  auth = getAuth(app);
}

// Initialize Firestore
const db = getFirestore(app);

export { app, auth, db };

