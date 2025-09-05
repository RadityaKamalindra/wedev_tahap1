// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAwP1AOGoZ3nE0aEH-g3IORp_PKst3HUWQ",
    authDomain: "team-finder-b985e.firebaseapp.com",
    projectId: "team-finder-b985e",
    storageBucket: "team-finder-b985e.firebasestorage.app",
    messagingSenderId: "644616370341",
    appId: "1:644616370341:web:75e0939bf8fca28163f54c",
    measurementId: "G-WKGWP82MK5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Make Firebase available globally
window.firebase = {
    db, 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where
};

console.log("Firebase initialized successfully");