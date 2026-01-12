"use client";

import { useState, useEffect } from "react";
import { useUser } from "@components/UserContext.js";

const RAW_API_BASE = "http://localhost:8000";

export default function FlashcardsPage() {
  const { user } = useUser();

  // dev-only fallback so the page works before auth is fully wired
  const DEV_UID = process.env.NEXT_PUBLIC_DEV_UID || "LOCAL_TEST_USER";
  const effectiveUser =
    user || (process.env.NODE_ENV !== "production" ? { uid: DEV_UID } : null);

  // form state
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  // deck dropdown state
  const [decks, setDecks] = useState([]); // [{id,name,description}, ...]
  const [selectedDeckId, setSelectedDeckId] = useState("");

  // UI state
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // Load the user's decks when a user is available
  useEffect(() => {
    if (!effectiveUser?.uid) return;

    (async function loadDecks() {
      try {
        const res = await fetch(
          `${RAW_API_BASE}/flashcards/sets?userId=${encodeURIComponent(
            effectiveUser.uid
          )}`
        );

        if (!res.ok) {
          console.error("Failed to load decks", res.status);
          return;
        }

        const data = await res.json(); // [{ id, name, description }, ...]
        setDecks(data);
        if (data.length > 0) setSelectedDeckId(data[0].id); // default to first deck
      } catch (err) {
        console.error("Error loading decks:", err);
      }
    })();
  }, [effectiveUser?.uid]);

  // create card handler
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const term = front.trim();
    const definition = back.trim();

    if (!term || !definition) {
      setMessage("Please enter both Front and Back.");
      return;
    }
    if (!selectedDeckId) {
      setMessage("Please choose a deck first.");
      return;
    }
    if (!effectiveUser?.uid) {
      setMessage("Please sign in.");
      return;
    }

    setSaving(true);

    try {
      const url = `${RAW_API_BASE}/flashcards/sets/${encodeURIComponent(
        selectedDeckId
      )}/flashcards?userId=${encodeURIComponent(effectiveUser.uid)}`;

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ term, definition }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Request failed (${res.status})`);
      }

      const data = await res.json(); // { id, term, definition }
      setMessage(`Created card ${data.id} in deck ${selectedDeckId}`);
      setFront("");
      setBack("");
    } catch (err) {
      setMessage(err.message || "Failed to save card.");
    } finally {
      setSaving(false);
    }
  }

  // if we STILL don't have a user (real or fallback), show nothing
  if (!effectiveUser) return null;

  return (
    <main className="min-h-screen flex flex-col items-center bg-[#0a0f19] text-white px-6 py-12">
      <section className="w-full max-w-xl flex flex-col gap-6">
        <h1 className="text-3xl font-bold">Create a Flashcard</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* choose deck */}
          <label className="text-sm font-medium">
            Which deck should this card go in?
            <select
              className="mt-1 w-full rounded border border-white/20 bg-black/40 p-2 text-white"
              value={selectedDeckId}
              onChange={(e) => setSelectedDeckId(e.target.value)}
            >
              {decks.length === 0 && (
                <option value="">
                  No decks yet. Go make one on /decks first.
                </option>
              )}
              {decks.map((deck) => (
                <option key={deck.id} value={deck.id}>
                  {deck.name}
                </option>
              ))}
            </select>
          </label>

          {/* front side */}
          <label className="text-sm font-medium">
            Front (question / term)
            <textarea
              value={front}
              onChange={(e) => setFront(e.target.value)}
              className="mt-1 w-full rounded border border-white/20 bg-black/40 p-2 text-white"
              placeholder="e.g., Mitochondria"
            />
          </label>

          {/* back side */}
          <label className="text-sm font-medium">
            Back (answer / definition)
            <textarea
              value={back}
              onChange={(e) => setBack(e.target.value)}
              className="mt-1 w-full rounded border border-white/20 bg-black/40 p-2 text-white"
              placeholder="e.g., Organelle that produces ATP..."
            />
          </label>

          {/* status */}
          {message && (
            <p className="text-xs text-green-300 bg-green-900/30 border border-green-600/40 rounded p-2">
              {message}
            </p>
          )}

          {/* submit */}
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded bg-blue-600 text-white font-medium py-2 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Flashcard"}
          </button>

          <p className="text-[10px] text-white/60 text-left leading-relaxed">
            This page saves new cards straight into the deck you pick using your
            signed-in uid (or the dev fallback while we wire up auth).
          </p>
        </form>
      </section>
    </main>
  );
}