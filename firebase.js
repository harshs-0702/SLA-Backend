
const { initializeApp, cert, getApps } = require("firebase-admin/app");

const { getFirestore } = require("firebase-admin/firestore");

const serviceAccount = require("./serviceAccountKey.json");

// Initialize Firebase
const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount),
    });

// Initialize Firestore
const db = getFirestore(app);

console.log("Firebase Admin Initialized Successfully");

module.exports = db;
