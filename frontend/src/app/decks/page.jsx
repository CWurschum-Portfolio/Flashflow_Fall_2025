"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { auth } from "../../../utils/firebase"; // path is from /src/app/decks/page.jsx

const RAW_API_BASE = "http://localhost:8000";

// Dev fallback ON in dev, auto-OFF in prod (override with NEXT_PUBLIC_DEV_ALLOW_ANON=false)
const DEV_ALLOW_ANON =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_DEV_ALLOW_ANON !== "false";

export default function DecksPage() {
  // Auth
  const [user, setUser] = useState(null);
  const [idToken, setIdToken] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  // Data
  const [decks, setDecks] = useState([]);
  const [loadingDecks, setLoadingDecks] = useState(true);
  const [deckError, setDeckError] = useState("");

  // Create form
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [createMsg, setCreateMsg] = useState("");

  // Auth watcher (dev fallback allowed)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      try {
        if (!u) {
          if (DEV_ALLOW_ANON) {
            setUser({ uid: "LOCAL_TEST_USER" });
            setIdToken(null);
            setErrMsg("");
          } else {
            setUser(null);
            setIdToken(null);
            setErrMsg("Please sign in to manage your decks.");
          }
        } else {
          setUser(u);
          setErrMsg("");
          try {
            const t = await u.getIdToken();
            setIdToken(t);
          } catch {
            setIdToken(null);
          }
        }
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  function authHeaders() {
    return idToken ? { Authorization: `Bearer ${idToken}` } : {};
  }

  async function fetchDecks(uid) {
    if (!uid) return;
    setLoadingDecks(true);
    setDeckError("");
    try {
      const res = await fetch(
        `${RAW_API_BASE}/flashcards/sets?userId=${encodeURIComponent(uid)}`,
        { headers: { ...authHeaders() } }
      );
      if (!res.ok) throw new Error("Failed to load decks");
      const json = await res.json();
      setDecks(Array.isArray(json) ? json : []);
    } catch (e) {
      setDeckError(e.message || "Error loading decks");
    } finally {
      setLoadingDecks(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    fetchDecks(user.uid);
  }, [user, idToken]);

  // Create
  async function handleCreateDeck(e) {
    e.preventDefault();
    if (!user?.uid) return;

    setSaving(true);
    setCreateMsg("");
    try {
      const res = await fetch(
        `${RAW_API_BASE}/flashcards/sets?userId=${encodeURIComponent(
          user.uid
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ name, description: desc }),
        }
      );
      if (!res.ok) throw new Error("Could not create deck");
      setName("");
      setDesc("");
      setCreateMsg("Deck created successfully!");
      await fetchDecks(user.uid);
    } catch (err) {
      setCreateMsg("Failed to create deck.");
      setDeckError(err.message || "Create deck error");
    } finally {
      setSaving(false);
    }
  }

  // Delete
  async function handleDeleteDeck(deckId) {
    if (!user?.uid) return;
    const ok = window.confirm("Delete this deck?");
    if (!ok) return;

    try {
      const res = await fetch(
        `${RAW_API_BASE}/flashcards/sets/${encodeURIComponent(
          deckId
        )}?userId=${encodeURIComponent(user.uid)}`,
        { method: "DELETE", headers: { ...authHeaders() } }
      );
      if (!res.ok) throw new Error("Delete failed");
      await fetchDecks(user.uid);
    } catch (err) {
      setDeckError(err.message || "Delete deck error");
    }
  }

  // Gates
  if (!authReady) return <div className="p-8">Checking sign in…</div>;
  if (!user)
    return <div className="p-8 text-red-600">{errMsg || "Not signed in."}</div>;

  // UI
  return (
    <main className="min-h-screen bg-[#0f1623] text-white p-8 flex flex-col gap-12">
      <div className="flex items-center gap-4 text-sm text-white/70">
        <Link href="/dashboard" className="underline">← Back to Dashboard</Link>
        <Link href="/flashcards" className="underline">+ Add Flashcards</Link>
      </div>

      {/* Create */}
      <section className="max-w-xl">
        <h1 className="text-3xl font-bold mb-4">Create a Deck</h1>
        <form
          onSubmit={handleCreateDeck}
          className="flex flex-col gap-4 bg-black/30 border border-white/10 rounded-lg p-4"
        >
          <label className="text-sm font-medium">
            Deck Name
            <input
              className="mt-1 w-full rounded border border-white/20 bg-black/40 p-2 text-white"
              placeholder="e.g., Biology"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="text-sm font-medium">
            Description (optional)
            <textarea
              className="mt-1 w-full rounded border border-white/20 bg-black/40 p-2 text-white"
              placeholder="Short summary for this deck..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </label>

          {createMsg && <p className="text-xs text-white/80">{createMsg}</p>}

          <button
            disabled={saving}
            className="w-full rounded bg-blue-600 text-white font-medium py-2 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Deck"}
          </button>
        </form>
      </section>

      {/* List */}
      <section className="max-w-xl">
        <h2 className="text-2xl font-semibold mb-4">Your Decks</h2>

        {loadingDecks && <p className="text-white/60 text-sm">Loading…</p>}
        {deckError && <p className="text-red-400 text-sm">Error: {deckError}</p>}

        {decks.length === 0 && !loadingDecks && !deckError && (
          <p className="text-white/60 text-sm">You haven’t created any decks yet.</p>
        )}

        <ul className="flex flex-col gap-4">
          {decks.map((deck) => (
            <li
              key={deck.id}
              className="rounded-lg border border-white/10 bg-black/30 p-4 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-lg font-bold">{deck.name}</div>
                  {deck.description && (
                    <div className="text-white/60 text-sm">{deck.description}</div>
                  )}
                </div>

                <button
                  onClick={() => handleDeleteDeck(deck.id)}
                  className="text-xs bg-red-600 hover:bg-red-700 text-white font-medium px-2 py-1 rounded"
                >
                  Delete
                </button>
              </div>

              <div className="flex gap-2 text-sm">
                <Link
                  href={`/decks/${deck.id}`}
                  className="bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded"
                >
                  View Cards
                </Link>
                <Link
                  href={`/studymode/${deck.id}`}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                >
                  Study
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

