const express = require("express");
const router = express.Router();

const {
  listSets,
  createSet,
  getSetById,
  deleteSet,
  getFlashcards,
  getFlashcardById,
  addFlashcard,
  updateFlashcard,
  deleteFlashcard,
} = require("../controllers/flashcardController");

/* Flashcard Sets */
router.get("/sets", listSets);
router.post("/sets", createSet);
router.get("/sets/:setId", getSetById);
router.delete("/sets/:setId", deleteSet);

/* Flashcards */
router.get("/sets/:setId/flashcards", getFlashcards);
router.get("/sets/:setId/flashcards/:cardId", getFlashcardById);
router.post("/sets/:setId/flashcards", addFlashcard);
router.put("/sets/:setId/flashcards/:cardId", updateFlashcard);
router.delete("/sets/:setId/flashcards/:cardId", deleteFlashcard);

module.exports = router;