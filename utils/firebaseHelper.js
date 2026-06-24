// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";

export const getFirebaseApp = function () {
   // TODO: Add SDKs for Firebase products that you want to use
   // https://firebase.google.com/docs/web/setup#available-libraries

   // Your web app's Firebase configuration
   const firebaseConfig = {
      apiKey: "AIzaSyCveVXGRTWOf7aiFuss0p74l3mtP0KQqLI",
      authDomain: "thesisproject-70868.firebaseapp.com",
      databaseURL: "https://thesisproject-70868-default-rtdb.europe-west1.firebasedatabase.app",
      projectId: "thesisproject-70868",
      storageBucket: "thesisproject-70868.firebasestorage.app",
      messagingSenderId: "551698389000",
      appId: "1:551698389000:web:c4f27b9552af69eeacd9bd"
   };

   // Initialize Firebase
   return initializeApp(firebaseConfig);
};