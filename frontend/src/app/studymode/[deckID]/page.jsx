"use client";

import Link from "next/link";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { usePerformance } from "../../../context/performanceContext";
import { motion } from "framer-motion";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../../utils/firebase";
import '../../../../styles/global.css';
import { userUse, useUser } from "@components/UserContext.js"
import { useRouter, useParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";

export default function StudyMode() {

  // grab global user context
  const { user } = useUser();
  const router = useRouter();
  const { deckID } = useParams();
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipStatus, setFlipStatus] = useState(false);
  const [studyStatus, setStudyStatus] = useState(false);
  const { correctCount, incorrectCount, setCorrectCount, setIncorrectCount } = usePerformance();
  


  // UI state for results modal
  const [showModal, setShowModal] = useState(false);
  const [finalResults, setFinalResults] = useState({ correct: 0, incorrect: 0 });

  // if there is no user, re-direct to /login
  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [router, user]);
  
  useEffect(() => {
    async function fetchDeck() {
      try {
        //find the deck on firebase
        const deckRef = collection(db, "users", user.uid, "sets", deckID, "flashcards");
        const cardsSnap = await getDocs(deckRef);      

      //set card data array to local variable
      setCards(cardsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error("Fetch Failed", err);
      }
    }

    if (deckID) fetchDeck();
  }, [deckID]);

  if (!user) {
    return (
      <div>
        <p>Redirecting to login...</p>
      </div>
    );
  }
  
  const startStudy = () => {
      setStudyStatus(true);
      setIndex(0);
      setFlipStatus(false);
      setCorrectCount(0);
      setIncorrectCount(0);
  };  
  
  const checkFlip = () => {
      setFlipStatus(!flipStatus);
  };

  const answered = (isCorrect) => {
      if (isCorrect) {
          setCorrectCount(correctCount + 1); 
      } else {
          setIncorrectCount(incorrectCount + 1); 
      }
      
      if (index < cards.length - 1) {
          setIndex(index + 1);
          setFlipStatus(false);
      } else { 
        setFinalResults({
          correct: correctCount + (isCorrect ? 1 : 0),
          incorrect: incorrectCount + (!isCorrect ? 1 : 0),
        }); 
        setStudyStatus(false);
        setShowModal(true);      
      }
  };  


return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      {!studyStatus ? (
        <>
          <h1 className="text-2xl font-bold mb-4">Study Mode</h1>
          <button
            onClick={startStudy}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Study
          </button>
        </>
      ) : (
        <>
          <h2 className="text-xl mb-4">
            Card {index + 1} of {cards.length}
          </h2>

          <div className="relative w-80 h-48 mb-6 perspective">
            <motion.div
              className="absolute w-full h-full rounded-xl shadow-lg cursor-pointer bg-white flex items-center justify-center text-center text-lg border-2"
              style={{ transformStyle: "preserve-3d" }}
              animate={{ rotateY: flipStatus ? 180 : 0 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            >
              <div className="absolute inset-0 flex items-center justify-center p-6 backface-hidden">
                <p className="text-gray-800 font-medium">
                  {cards[index]?.term}
                </p>
              </div>

              <div className="absolute inset-0 flex items-center justify-center p-6 rotateY-180 backface-hidden">
                <p className="text-gray-800 font-medium">
                  {cards[index]?.definition}
                </p>
              </div>
            </motion.div>
          </div>

          {!flipStatus ? (
            <button
              onClick={() => setFlipStatus(true)}
              className="bg-yellow-500 text-white px-5 py-2 rounded-lg hover:bg-yellow-600 transition"
            >
              Flip
            </button>
          ) : (
            <div className="flex gap-4">
              <button
                onClick={() => answered(true)}
                className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
              >
                Correct
              </button>
              <button
                onClick={() => answered(false)}
                className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition"
              >
                Incorrect
              </button>
            </div>
          )}
        </>
      )}

      {/* ✅ Modal lives outside of both branches */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-96 max-w-sm text-center">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Study Session Complete!</h2>
            <p className="mb-2 text-gray-900">Correct: {finalResults.correct}</p>
            <p className="mb-4 text-gray-900">Incorrect: {finalResults.incorrect}</p>
            <button
              onClick={() => setShowModal(false)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}



