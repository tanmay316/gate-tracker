const firebaseConfig = {
  apiKey: "AIzaSyDsyqMQVNTr7ATz2WXDzJI44LKb3bkH67c",
  authDomain: "gate-tracker-2027-32c0c.firebaseapp.com",
  projectId: "gate-tracker-2027-32c0c",
  storageBucket: "gate-tracker-2027-32c0c.firebasestorage.app",
  messagingSenderId: "737761570080",
  appId: "1:737761570080:web:6bd9f19ae6e6608c03fb45",
  measurementId: "G-K4T89WYRB2"
};

// Initialize Firebase only if API key is present
let db = null;
let storage = null;
if (firebaseConfig.apiKey) {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    storage = firebase.storage();
    console.log("Firebase initialized");
} else {
    console.log("Firebase config missing. Using localStorage fallback.");
}

window.db = db;
window.storage = storage;
