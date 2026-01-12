"use client";

import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { GrFormPreviousLink, GrFormNextLink } from "react-icons/gr";
import { auth } from "../utils/firebase";

const RAW_API_BASE = "http://localhost:8000"; // talks straight to backend for now

export default function CreateDeckForm({ onCreated }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");

    if (!name.trim()) {
      setMsg("Please enter a deck name");
      return;
    }

    // Get the signed-in Firebase user at submit time
    const u = auth.currentUser;
    if (!u) {
      setMsg("Please sign in to create a deck.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        `${RAW_API_BASE}/flashcards/sets?userId=${encodeURIComponent(u.uid)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, description: desc }),
        }
      );

      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const created = await res.json();
      setMsg("Deck created!");
      onCreated?.(created);
      setName("");
      setDesc("");
    } catch (err) {
      console.error(err);
      setMsg("Failed to create deck. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label>
        Deck Name:
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 rounded w-full"
        />
      </label>

      <label>
        Description:
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="border p-2 rounded w-full"
        />
      </label>

      <button
        disabled={saving}
        className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        {saving ? "Saving..." : "Create Deck"}
      </button>

      {msg && <p className="text-sm mt-2 text-white">{msg}</p>}
    </form>
  );
}
