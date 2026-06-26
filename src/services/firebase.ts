import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAxbBbttgnvHkzp955oT6-suqjXK_pQvL0",
  authDomain: "health-echo-12345.firebaseapp.com",
  projectId: "health-echo-12345",
  storageBucket: "health-echo-12345.firebasestorage.app",
  messagingSenderId: "757169006817",
  appId: "1:757169006817:web:409439ecbdd863abfc6fa0",
  measurementId: "G-7D7FJHRN1M"
};

const app = initializeApp(firebaseConfig);

const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

const auth = getAuth(app);

const db = getFirestore(app);

export { app, auth, db, analytics };