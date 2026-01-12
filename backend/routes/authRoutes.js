// File: backend/routes/authRoutes.js
// Purpose: Handles authentication-related routes (login, signup, verify token)

const express = require("express");
const admin = require("../config/firebaseAdmin");
const verifyToken = require("../middleware/verifyToken");

const router = express.Router();

/**
 * Verifies ID tokens from client
 * Doc: https://firebase.google.com/docs/auth/admin/verify-id-tokens#web
 */
router.post("/", verifyToken, (req, res) => {
  // Send req.user back if successful
  return res.status(200).json({
    message: "Authorized User.",
    uid: req.user.uid,
    email: req.user.email,
  });
});

module.exports = router;