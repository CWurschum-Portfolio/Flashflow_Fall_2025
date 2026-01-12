// /* TEST FIRESTORE CONNECTION */

// const admin = require('../config/firebaseAdmin');
// const db = admin.firestore();

// /**
//  *  Tests connecting to the Firestore.
//  */
// async function testFirestore() {
//     try {
//         await db.collection('test-collection').doc('test-doc').set({
//             message: 'Hello from Firebase Admin!',
//             timestamp: admin.firestore.FieldValue.serverTimestamp(),
//         });
    
//         const doc = await db.collection('test-collection').doc('test-doc').get();

//         if (doc.exists) {
//             console.log("Firestore setup complete");
//             console.log("Document data:", doc.data());
//         } else {
//             console.log("Document not found.");
//         }
//     } catch (error) {
//         console.error("Error accessing Firestore: ", error);
//     }
// }

// testFirestore();