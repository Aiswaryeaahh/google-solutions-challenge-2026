// src/services/firebaseClient.js
import { initializeApp } from "firebase/app";
import { getFirestore, collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";

const firebaseConfig = {
  projectId: "mock-project-id", // To be replaced with real configuration via Vite env
};

let app, db = null;
try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
} catch(e) {
    console.warn("Could not init real firebase client. Using mock DB layer.");
}

export { db, collection, onSnapshot, query, orderBy, limit };
