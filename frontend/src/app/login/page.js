'use client';

import { useEffect, useState } from "react";
import { auth, db } from "../../../utils/firebase";
import { onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // grab JWT if user exists and redirect to dashboard, else, redirect back to login
      if (user) {
        const token = await user.getIdToken();
        console.log("Token: " + token);

        // send Data to backend via fetch api
        const response = await fetch('http://localhost:8000/auth', {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (response.ok) {
          const data = await response.json();
          console.log(`${data.message}: uid: ${data.uid} email: ${data.email}`);
          // Force a full reload so layout and global CSS apply
          router.push("/dashboard");
        } else {
          const errorText = await response.text();
          console.error("Backend auth failed.", errorText);
        }
      }
      
    } catch (error) {
      console.error("Login failed.", error);
      setMessage("Invalid email or password.");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "auto", padding: "20px" }}>
      <h1
        className="text-5xl font-bold mb-6"
        >Login</h1>
      <br /><br />
      <form onSubmit={handleLogin}>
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
          type="submit">Log in</button>
      </form>
      <br />
      <p>{message}</p>
      <p>Don&apos;t have an account? {" "}
        <Link href="/signup" className="text-blue-600 hover:underline">
        Sign Up
        </Link>
      </p>
    </div>
  );
}
