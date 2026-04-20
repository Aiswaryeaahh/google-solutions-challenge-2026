const admin = require('firebase-admin');

// We'll initialize firebase using credentials from ENV or default app if deployed to Cloud Run
let db;

function initializeFirebase() {
    try {
        if (!admin.apps.length) {
            // Trying checking if there's an explicit private key setup (local dev)
            if (process.env.FIREBASE_PRIVATE_KEY) {
                admin.initializeApp({
                    credential: admin.credential.cert({
                        projectId: process.env.FIREBASE_PROJECT_ID,
                        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                    })
                });
                console.log("[Firebase] Initialized with Service Account");
            } else {
                // Application Default Credentials (e.g. Cloud Run)
                admin.initializeApp();
                console.log("[Firebase] Initialized with Application Default Credentials");
            }
        }
        db = admin.firestore();
    } catch (err) {
        console.error("[Firebase] Init error", err);
    }
}

async function publishEvent(collection, document) {
    if (!db) initializeFirebase();
    try {
        const docRef = db.collection(collection).doc();
        await docRef.set({ ...document, timestamp: admin.firestore.FieldValue.serverTimestamp() });
        return { success: true, id: docRef.id };
    } catch (e) {
        console.error("[Firebase] Publish error", e);
        return { success: false, error: e };
    }
}

module.exports = { initializeFirebase, publishEvent };
