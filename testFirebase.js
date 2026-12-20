    
const db = require("./firebase");

async function testFirebase() {
  try {
    // Read-only Firestore connection test
    await db.collection("_connection_test")
      .doc("check")
      .get();

    console.log("Firebase Firestore Connected Successfully!");
  } catch (error) {
    console.error("Firebase Connection Failed:", error.message);
  }
}

testFirebase();
