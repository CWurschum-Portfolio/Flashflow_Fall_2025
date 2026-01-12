"use client";

import { useState } from "react";
import { auth } from "../utils/firebase";

/** Config I can change during testing if needed  */
// Local dev API base: backend runs on 8000 our server.js
const API_BASE = "http://localhost:8000";

/**
 * Component: FlashcardForm
 * - Holds form state (front/back).
 * - Validates inputs.
 * - Calls POST /flashcards/sets/:setId/flashcards with { term, definition }.
 * - Shows success/error messages and disables the button while saving.
 */
export default function FlashcardForm({ setId }) {
  // form state
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  // simple UI state
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  /**
   * Submit handler
   * 1) Prevent page reload
   * 2) Trim + validate inputs
   * 3) POST to my backend
   * 4) Show result and reset form on success
   */
 async function handleSubmit(e) {
   e.preventDefault();
   setMessage("");

   const term = front.trim();
   const definition = back.trim();

   if (!term || !definition) {
     setMessage("Please enter both Front and Back.");
     return;
   }

   // Guard BEFORE setting saving=true
   const u = auth.currentUser;
   if (!u) {
     setMessage("Please sign in first.");
     return;
   }
   if (!setId) {
     setMessage("Pick a deck first.");
     return;
   }

   setSaving(true);
   try {
     const url = `${API_BASE}/flashcards/sets/${encodeURIComponent(
       setId
     )}/flashcards?userId=${encodeURIComponent(u.uid)}`;

     const res = await fetch(url, {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ term, definition }),
     });

     if (!res.ok) {
       const err = await res.json().catch(() => ({}));
       throw new Error(err.error || `Request failed (${res.status})`);
     }

     setMessage("Flashcard saved!");
     setFront("");
     setBack("");
   } catch (err) {
     console.error(err);
     setMessage(err.message || "Failed to save flashcard.");
   } finally {
     setSaving(false);
   }
 }

  /* Render the form */
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full max-w-md">
      <label className="font-medium">Front</label>
      <textarea
        value={front}
        onChange={(e) => setFront(e.target.value)}
        className="border p-2 rounded"
        placeholder="e.g., Mitochondria"
      />

      <label className="font-medium">Back</label>
      <textarea
        value={back}
        onChange={(e) => setBack(e.target.value)}
        className="border p-2 rounded"
        placeholder="e.g., Organelle that produces ATP..."
      />

      {/* Status message (success or error) */}
      {message && <p className="text-sm">{message}</p>}

      <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Create Flashcard"}
            </button>
          </form>
        );
      }
