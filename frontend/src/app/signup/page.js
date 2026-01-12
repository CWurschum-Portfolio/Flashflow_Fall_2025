'use client';

import { useState } from "react";
import { auth, db } from "../../../utils/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import Link from "next/link";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      // Create user with Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Store user data in Firestore
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        createdAt: new Date()
      });

      setMessage("Signup successful.");
    } catch (error) {
      console.error("Signup failed.", error);
      setMessage("Error");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "auto", padding: "20px" }}>
      <h1
        className="text-5xl font-bold mb-6"
        >Sign Up</h1>
      <br /><br />
      <form onSubmit={handleSignup}>
        <label>Email</label>
        
        <input 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required 
          className="border border-gray-300 rounded px-3 py-2 w-full"
        />
        <br /><br />
        <label>Password</label>
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
          className="border border-gray-300 rounded px-3 py-2 w-full"
        />
        <br /><br />
        <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          type="submit">Sign Up</button>
      </form>
      <br />
      <p>{message}</p>
      <p>Already have an account? {" "}
        <Link href= "/login" className="text-blue-600 hover:underline">
        Log in
        </Link>
      </p>
    </div>
  );
}
