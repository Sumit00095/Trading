import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD-D_-lc0IMdoaMm_6YsCv2WB7tuK6HCBA",
  authDomain: "trading-b1b93.firebaseapp.com",
  projectId: "trading-b1b93",
  storageBucket: "trading-b1b93.firebasestorage.app",
  messagingSenderId: "24858600279",
  appId: "1:24858600279:web:9d763690ab6b79d008d412",
  measurementId: "G-WWZJCBH0KP",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
