'use client'

import Link from "next/link";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";
import SignupButton from "./SignupButton";
import ProfileButton from "./ProfileButton";
import { auth } from "../utils/firebase";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

export default function Navbar() {

  // set up user state for Navbar
  const [user, setUser] = useState(null);

  // every time auth's state is changed, set the state of user to auth's current user
  // this will either be an actual user or null.
  useEffect(() => {
    const onUserChange = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return onUserChange;
  }, []);

  return (
    <nav className="navbar">
        <Link href="/" className="site-title">FlashFlow</Link>
      <ul>
        <li><Link href="/" className="btn">Home</Link></li>
        {user ? (
          <>
            <li><Link href="/dashboard" className="btn">Dashboard</Link></li>
            <li><ProfileButton/></li>
            <li><LogoutButton/></li>
          </> 
        ) : (
          <>
            <li><SignupButton/></li>
            <li><LoginButton/></li>
          </>
        )
        }
      </ul>
    </nav>
  );
}