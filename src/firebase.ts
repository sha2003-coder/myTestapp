/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBIsfFIT8Jk_a6ODX7YdT_3uzPbIbsfFO0",
  authDomain: "mytestprj-fe010.firebaseapp.com",
  projectId: "mytestprj-fe010",
  storageBucket: "mytestprj-fe010.firebasestorage.app",
  messagingSenderId: "730315484117",
  appId: "1:730315484117:web:1766697141053f5f4b2b5c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

export default app;
