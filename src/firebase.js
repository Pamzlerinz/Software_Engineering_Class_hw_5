// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCVVgqoGn27qlTxXIm18q8y6_sxQCiD5RY",
  authDomain: "boggle-solver-a85db.firebaseapp.com",
  projectId: "boggle-solver-a85db",
  storageBucket: "boggle-solver-a85db.firebasestorage.app",
  messagingSenderId: "999410560112",
  appId: "1:999410560112:web:7c80633f7a62cd536f58b5",
  measurementId: "G-SKDH9YQ1NM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);

// Initialize services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);