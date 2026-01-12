"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth } from "../../../utils/firebase.js";
import { userUse, useUser } from "@components/UserContext.js"
import { useEffect } from "react";

export default function Dashboard() {

  // grab global user context
  const { user } = useUser();
  const router = useRouter();

  // if there is no user, re-direct to /login
  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [router, user]);

  // if a user doesn't exist, do not show anything other than a blank component, showing redirect message
  if (!user) {
    return (
      <div>
        <p>Redirecting to login...</p>
      </div>
    );
  }
  
  


  // Moves to the Decks page (instead of /flashcards)
  const goFlashcards = () => router.push("/decks");

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 gap-4">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <button
        onClick={() => router.push("/decks")}
        className="bg-green-400 text-black px-6 py-3 rounded-lg hover:bg-green-500 transition-colors"
      >
        Your Decks
      </button>
    </div>
  )
}