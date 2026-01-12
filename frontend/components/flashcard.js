"use client";

import { useState } from "react";

export default function Flashcard({
  front = "",
  back = "",
  initiallyFlipped = false,
  onFlip,
}) {
  const [flipped, setFlipped] = useState(initiallyFlipped);

  // Flip the card and let parent component know if needed
  const handleFlip = () => {
    const next = !flipped;
    setFlipped(next);
    if (onFlip) onFlip(next);
  };

  return (
    <div
      className="w-full max-w-md rounded-xl border border-white/10 bg-white/5 p-4 shadow"
      role="group"
      aria-labelledby="flashcard-title"
    >
      <div id="flashcard-title" className="mb-2 text-sm text-white/70">
        {flipped ? "Back" : "Front"}
      </div>

      <div className="min-h-24 whitespace-pre-wrap rounded-lg bg-black/30 p-4 text-base">
        {flipped ? back : front}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handleFlip}
          className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
          aria-pressed={flipped}
          aria-label="Flip flashcard"
        >
          {flipped ? "Show Front" : "Show Back"}
        </button>
      </div>
    </div>
  );
}