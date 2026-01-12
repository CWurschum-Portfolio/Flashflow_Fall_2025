const admin = require("../config/firebaseAdmin");
const db = admin.firestore();
const { FieldValue } = admin.firestore;

/* helpers */

// Grab UID from auth or testing fallback.
function resolveUid(req) {
  // 1. real sources first
  const real = req.user?.uid || req.body.userId || req.query.userId;
  if (real) return real;

  // 2. local/dev fallback
  if (process.env.NODE_ENV !== "production") {
    return "LOCAL_TEST_USER";
  }

  // 3. prod = fail loud lol
  return null;
}

// Build a reference to the user's sets collection.
function setsCol(uid) {
  return db.collection("users").doc(uid).collection("sets");
}

// Build a reference to a specific set’s flashcards collection.
function cardsCol(uid, setId) {
  return setsCol(uid).doc(setId).collection("flashcards");
}

/* SETS (Issue #28) */

/**
 * GET /sets
 * List all sets for the current user.
 */
exports.listSets = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const snap = await setsCol(uid).orderBy("createdAt", "desc").get();
    const sets = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return res.status(200).json(sets);
  } catch (err) {
    console.error("listSets error:", err);
    return res.status(500).json({ error: "Failed to list sets" });
  }
};

/**
 * POST /sets
 * Create a new set for the current user.
 * Body: { name (required), description? }
 */
exports.createSet = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { name, description = "" } = req.body;
    if (!name) return res.status(400).json({ error: "Field 'name' is required" });

    const docRef = await setsCol(uid).add({
      name,
      description,
      createdAt: FieldValue.serverTimestamp(),
      createdBy: uid,
    });

    return res.status(201).json({ id: docRef.id, name, description });
  } catch (err) {
    console.error("createSet error:", err);
    return res.status(500).json({ error: "Failed to create set" });
  }
};

/**
 * GET /sets/:setId
 * Read a single set by ID.
 */
exports.getSetById = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { setId } = req.params;
    const doc = await setsCol(uid).doc(setId).get();
    if (!doc.exists) return res.status(404).json({ error: "Set not found" });

    return res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (err) {
    console.error("getSetById error:", err);
    return res.status(500).json({ error: "Failed to get set" });
  }
};

/**
 * DELETE /sets/:setId
 * Delete a set and all of its flashcards (shallow, batched).
 */
exports.deleteSet = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { setId } = req.params;

    // Delete all flashcards in the set in small batches
    const col = cardsCol(uid, setId);
    const batchSize = 300;
    while (true) {
      const snap = await col.limit(batchSize).get();
      if (snap.empty) break;

      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();

      if (snap.size < batchSize) break;
    }

    // Delete the set doc
    await setsCol(uid).doc(setId).delete();
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("deleteSet error:", err);
    return res.status(500).json({ error: "Failed to delete set" });
  }
};

/* FLASHCARDS (Issues #7, #27) */

/**
 * GET /sets/:setId/flashcards
 * List all flashcards in a set.
 */
exports.getFlashcards = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { setId } = req.params;
    if (!setId) return res.status(400).json({ error: "Missing setId" });

    const snap = await cardsCol(uid, setId).orderBy("createdAt", "desc").get();
    const flashcards = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.status(200).json(flashcards);
  } catch (err) {
    console.error("getFlashcards error:", err);
    return res.status(500).json({ error: "Failed to fetch flashcards" });
  }
};

/**
 * GET /sets/:setId/flashcards/:cardId
 * Read a single flashcard by ID.
 */
exports.getFlashcardById = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { setId, cardId } = req.params;
    const doc = await cardsCol(uid, setId).doc(cardId).get();
    if (!doc.exists) return res.status(404).json({ error: "Flashcard not found" });

    return res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (err) {
    console.error("getFlashcardById error:", err);
    return res.status(500).json({ error: "Failed to fetch flashcard" });
  }
};

/**
 * POST /sets/:setId/flashcards
 * Create a flashcard in a set.
 * Body: { term (required), definition (required) }
 */
exports.addFlashcard = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { setId } = req.params;
    const { term, definition } = req.body;

    if (!setId) return res.status(400).json({ error: "Missing setId" });
    if (!term || !definition) {
      return res.status(400).json({ error: "Fields 'term' and 'definition' are required" });
    }

    const docRef = await cardsCol(uid, setId).add({
      term,
      definition,
      createdAt: FieldValue.serverTimestamp(),
      createdBy: uid,
    });

    return res.status(201).json({ id: docRef.id, term, definition });
  } catch (err) {
    console.error("addFlashcard error:", err);
    return res.status(500).json({ error: "Failed to add flashcard" });
  }
};

/**
 * PUT /sets/:setId/flashcards/:cardId
 * Update a flashcard (partial overwrite allowed).
 * Body: { term?, definition? }
 */
exports.updateFlashcard = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { setId, cardId } = req.params;
    const { term, definition } = req.body;

    if (!setId || !cardId) return res.status(400).json({ error: "Missing setId or cardId" });
    if (!term && !definition) {
      return res.status(400).json({ error: "Nothing to update. Provide 'term' and/or 'definition'." });
    }

    const ref = cardsCol(uid, setId).doc(cardId);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ error: "Flashcard not found" });

    await ref.update({
      ...(term !== undefined ? { term } : {}),
      ...(definition !== undefined ? { definition } : {}),
    });

    const updated = await ref.get();
    return res.status(200).json({ id: updated.id, ...updated.data() });
  } catch (err) {
    console.error("updateFlashcard error:", err);
    return res.status(500).json({ error: "Failed to update flashcard" });
  }
};

/**
 * DELETE /sets/:setId/flashcards/:cardId
 * Delete a flashcard by ID.
 */
exports.deleteFlashcard = async (req, res) => {
  try {
    const uid = resolveUid(req);
    if (!uid) return res.status(400).json({ error: "Missing user ID" });

    const { setId, cardId } = req.params;
    if (!setId || !cardId) return res.status(400).json({ error: "Missing setId or cardId" });

    await cardsCol(uid, setId).doc(cardId).delete();
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("deleteFlashcard error:", err);
    return res.status(500).json({ error: "Failed to delete flashcard" });
  }
};



