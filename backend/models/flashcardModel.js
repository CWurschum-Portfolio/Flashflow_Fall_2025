const admin = require("../config/firebaseAdmin"); // Firebase Admin SDK
const db = admin.firestore();

// Reference to the top-level “flashcards” collection in Firestore
const flashcardsCollection = db.collection("flashcards");

/*
   CREATE
   Add a new flashcard to the Firestore collection.
*/
async function createFlashcard(data) {
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  // Standard flashcard structure
  const flashcardData = {
    front: data.front,
    back: data.back,
    createdBy: data.createdBy || null, // who created it
    setId: data.setId || null,         // which set it belongs to (optional)
    createdAt: timestamp,              // auto timestamp
  };

  const docRef = await flashcardsCollection.add(flashcardData);
  return { id: docRef.id, ...flashcardData };
}

/*
   READ (All)
   Get all flashcards, optionally filtering by user or set.
*/
async function getFlashcards(filters = {}) {
  let query = flashcardsCollection;

  // Allow optional filtering by creator or set
  if (filters.createdBy) query = query.where("createdBy", "==", filters.createdBy);
  if (filters.setId) query = query.where("setId", "==", filters.setId);

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/*
   READ (One)
   Fetch a single flashcard by its document ID.
*/
async function getFlashcardById(id) {
  const doc = await flashcardsCollection.doc(id).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

/*
   UPDATE
   Edit an existing flashcard by its ID.
*/
async function updateFlashcard(id, data) {
  const docRef = flashcardsCollection.doc(id);
  const doc = await docRef.get();

  if (!doc.exists) return false; // no card found

  await docRef.update({
    ...data,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return true;
}

/*
   DELETE
   Remove a flashcard from Firestore by its ID.
*/
async function deleteFlashcard(id) {
  const docRef = flashcardsCollection.doc(id);
  const doc = await docRef.get();

  if (!doc.exists) return false;

  await docRef.delete();
  return true;
}

// Export all model functions so controllers can use them
module.exports = {
  createFlashcard,
  getFlashcards,
  getFlashcardById,
  updateFlashcard,
  deleteFlashcard,
};