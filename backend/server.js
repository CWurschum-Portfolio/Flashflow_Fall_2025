const express = require("express");
const cors = require("cors");
const path = require("path");

// Routes
const authRoutes = require("./routes/authRoutes");
const flashcardRoutes = require("./routes/flashcardRoutes");

const app = express();
const PORT = process.env.PORT || 8000;

/* Middleware */
app.use(cors());
app.use(express.json());

/*  API Routes */
app.use("/auth", authRoutes);
app.use("/flashcards", flashcardRoutes);


/* Start Server (only when run directly) */
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`);
  });
}

/* Export app for Supertest/Jest */
module.exports = app;