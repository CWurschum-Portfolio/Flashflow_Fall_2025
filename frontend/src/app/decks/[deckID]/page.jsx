"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../../../utils/firebase";
import FlashcardForm from "../../../../components/FlashcardForm";

const RAW_API_BASE = "http://localhost:8000";

// Dev fallback: enabled in dev, auto-off in prod (override with NEXT_PUBLIC_DEV_ALLOW_ANON=false)
const DEV_ALLOW_ANON =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_DEV_ALLOW_ANON !== "false";

export default function DeckDetailPage() {
  const { deckID } = useParams();

  // Auth
  const [uid, setUid] = useState(null);
  const [idToken, setIdToken] = useState(null);

  // Data
  const [deckInfo, setDeckInfo] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  // UI
  const [showCreator, setShowCreator] = useState(false);

  // Edit state
  const [editingCardId, setEditingCardId] = useState(null);
  const [editTerm, setEditTerm] = useState("");
  const [editDefinition, setEditDefinition] = useState("");

  // --- Auth watcher (with dev fallback) ---
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        if (DEV_ALLOW_ANON) {
          setUid("LOCAL_TEST_USER");
          setIdToken(null);
        } else {
          setUid(null);
          setIdToken(null);
        }
      } else {
        setUid(u.uid);
        try {
          setIdToken(await u.getIdToken());
        } catch {
          setIdToken(null);
        }
      }
    });
    return () => unsub();
  }, []);

  const authHeaders = idToken ? { Authorization: `Bearer ${idToken}` } : {};

  // --- Data loaders ---
  async function loadDeckAndCards(deckId, userId) {
    const deckRes = await fetch(
      `${RAW_API_BASE}/flashcards/sets/${encodeURIComponent(
        deckId
      )}?userId=${encodeURIComponent(userId)}`,
      { headers: { ...authHeaders } }
    );
    if (!deckRes.ok) throw new Error("Could not load deck");
    const deckJson = await deckRes.json();
    setDeckInfo(deckJson);

    const cardsRes = await fetch(
      `${RAW_API_BASE}/flashcards/sets/${encodeURIComponent(
        deckId
      )}/flashcards?userId=${encodeURIComponent(userId)}`,
      { headers: { ...authHeaders } }
    );
    if (!cardsRes.ok) throw new Error("Could not load cards");
    const cardsJson = await cardsRes.json();
    setCards(Array.isArray(cardsJson) ? cardsJson : []);
  }

  useEffect(() => {
    if (!deckID || !uid) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setErrMsg("");
        await loadDeckAndCards(deckID, uid);
      } catch (e) {
        if (!cancelled) setErrMsg(e.message || "Failed to load deck");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [deckID, uid, idToken]);

  // --- Edit handlers ---
  function startEdit(card) {
    setEditingCardId(card.id);
    setEditTerm(card.term || "");
    setEditDefinition(card.definition || "");
  }

  function cancelEdit() {
    setEditingCardId(null);
    setEditTerm("");
    setEditDefinition("");
  }

  async function handleSaveEdit(cardId) {
    try {
      const res = await fetch(
        `${RAW_API_BASE}/flashcards/sets/${encodeURIComponent(
          deckID
        )}/flashcards/${encodeURIComponent(cardId)}?userId=${encodeURIComponent(
          uid
        )}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({ term: editTerm, definition: editDefinition }),
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Update failed");
      }
      const updated = await res.json();
      setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, ...updated } : c)));
      cancelEdit();
    } catch (e) {
      alert(e.message || "Could not update card");
    }
  }

  async function handleDeleteCard(cardId) {
    const yes = window.confirm("Delete this flashcard?");
    if (!yes) return;
    try {
      const res = await fetch(
        `${RAW_API_BASE}/flashcards/sets/${encodeURIComponent(
          deckID
        )}/flashcards/${encodeURIComponent(cardId)}?userId=${encodeURIComponent(
          uid
        )}`,
        { method: "DELETE", headers: { ...authHeaders } }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Delete failed");
      }
      setCards((prev) => prev.filter((c) => c.id !== cardId));
      if (editingCardId === cardId) cancelEdit();
    } catch (e) {
      alert(e.message || "Could not delete card");
    }
  }

  // --- Gates ---
  if (loading) {
    return (
      <main className="min-h-screen bg-[#0f1623] text-white p-8">
        <p>Loading deck…</p>
      </main>
    );
  }
  if (errMsg) {
    return (
      <main className="min-h-screen bg-[#0f1623] text-white p-8">
        <p className="text-red-400">{errMsg}</p>
      </main>
    );
  }
  if (!deckInfo) {
    return (
      <main className="min-h-screen bg-[#0f1623] text-white p-8">
        <p>Deck not found.</p>
      </main>
    );
  }

  // --- UI ---
  return (
    <main className="min-h-screen bg-[#0f1623] text-white p-8 space-y-8">
      {/* Breadcrumbs */}
      <div className="text-sm text-white/70">
        <Link href="/decks" className="underline">
          ← Back to Decks
        </Link>
      </div>

      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{deckInfo.name}</h1>
          <p className="text-white/70">
            {deckInfo.description || "No description"}
          </p>
          <p className="text-white/60 text-sm mt-1">
            {cards.length} card{cards.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowCreator((s) => !s)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded"
          >
            {showCreator ? "Close Creator" : "Add Card"}
          </button>
          <Link
            href={`/studymode/${deckID}`}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded"
          >
            Study
          </Link>
          <button
            onClick={() => loadDeckAndCards(deckID, uid)}
            className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded"
          >
            Refresh
          </button>
        </div>
      </header>

      {/* Creator (toggled) */}
      {showCreator && (
        <section className="max-w-2xl bg-black/30 border border-white/10 rounded-lg p-4">
          <FlashcardForm setId={deckID} />
          <p className="text-xs text-white/60 mt-2">
            After creating a card, click <strong>Refresh</strong> to update the list.
          </p>
        </section>
      )}

      {/* Card list */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Cards in this deck</h2>
        {cards.length === 0 ? (
          <p className="text-white/60">No cards yet.</p>
        ) : (
          <ul className="space-y-3">
            {cards.map((card) => {
              const isEditing = editingCardId === card.id;
              return (
                <li
                  key={card.id}
                  className="rounded border border-white/10 bg-black/30 p-4 flex flex-col gap-3"
                >
                  {isEditing ? (
                    <>
                      <input
                        value={editTerm}
                        onChange={(e) => setEditTerm(e.target.value)}
                        className="bg-black/40 border border-white/20 rounded px-2 py-1 text-white"
                        placeholder="Front"
                      />
                      <textarea
                        value={editDefinition}
                        onChange={(e) => setEditDefinition(e.target.value)}
                        className="bg-black/40 border border-white/20 rounded px-2 py-1 text-white"
                        placeholder="Back"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveEdit(card.id)}
                          className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="bg-gray-500 hover:bg-gray-600 text-white text-xs px-3 py-1 rounded"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleDeleteCard(card.id)}
                          className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between gap-4">
                      <div>
                        <div className="text-white font-medium">
                          {card.term}
                        </div>
                        <div className="text-white/70 text-sm">
                          {card.definition}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(card)}
                          className="bg-sky-500 hover:bg-sky-600 text-white text-xs px-3 py-1 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCard(card.id)}
                          className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}