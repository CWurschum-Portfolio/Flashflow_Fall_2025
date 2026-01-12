# Flashcards Backend Setup
This document explains how the flashcard model routes & controller works in backend

## Related files
-`backend/controllers/flashcardController.js`: Handles logic for flashcard requests
-`backend/routes/flashcardRoutes.js`: Defines the API endpoints (create, read, update, delete).
-`backend/server.js`: Connects everything and runs the Express server

## File Overview
- `backend/controllers/FlashcardController.js`: Handles the request and response logic for flashcards.
- `backend/routes/flashcardRoutes.js`: Defines routes like create, get, update, and delete for flashcards
- `backend/server.js`: Entry point that sets up Express, connects routes, and runs the backend server

## Next Steps

1. Initialize `package.json` and install dependencies (e.g., `express`, `firebase-admin`).
2. Implement base `server.js` to load Express and connect routes.