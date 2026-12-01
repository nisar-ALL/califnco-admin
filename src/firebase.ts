import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDCbSmr3h-M1Ibql8LHFUuIGAa7s9K5rLI",
  authDomain: "califnco-app-fab14.firebaseapp.com",
  projectId: "califnco-app-fab14",
  storageBucket: "califnco-app-fab14.firebasestorage.app",
  messagingSenderId: "1015277950168",
  appId: "1:1015277950168:web:35bc8093773208287673ad",
  measurementId: "G-0MFLQBV8F2"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);