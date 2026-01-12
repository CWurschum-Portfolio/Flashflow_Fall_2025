// File: backend/middleware/verifyToken.js
// Purpose: Express middleware to verify Firebase ID tokens

const admin = require("../config/firebaseAdmin");

async function verifyToken(req, res, next) {
  try {
    // Get token from "Authorization: Bearer <token>" OR idToken in body/query (for testing)
    const authHeader = req.headers.authorization || "";
    const bearer = authHeader.match(/^Bearer\s+(.+)$/i);
    const idToken = bearer?.[1] || req.body?.idToken || req.query?.idToken;

    if (!idToken) {
      return res.status(401).json({ error: "Missing ID token" });
    }

    // Verify with Firebase Admin
    const decoded = await admin.auth().verifyIdToken(idToken);

    // Attach minimal user info for handlers
    req.user = { uid: decoded.uid, email: decoded.email || null };
    return next();
  } catch (err) {
    console.error("verifyToken error:", err);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = verifyToken;