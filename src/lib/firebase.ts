
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  projectId: "apoj-lms-lite",
  appId: "1:320452433873:web:c8cd06aecce6a5ae8732f0",
  storageBucket: "apoj-lms-lite.appspot.com",
  apiKey: "AIzaSyDfkEAdISEPN65eftClkfcdSFFWvPiDito",
  authDomain: "apoj-lms-lite.firebaseapp.com",
  messagingSenderId: "320452433873",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
