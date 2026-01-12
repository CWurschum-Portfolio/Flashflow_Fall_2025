'use client'

import { signOut } from "firebase/auth";
import { auth } from "../utils/firebase";
import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Component that handles logging out a user from a session. Directly uses
 * next router to programmatically ensure redirect takes place after the user
 * is properly signed out.
 * @param {*} href 
 * @returns 
 */
export default function LogoutButton({href = "/login"}) {

    const [showPopup, setShowPopup] = useState(null);

    const router = useRouter();

    const logout = async () => {
        try {
            const response = await signOut(auth);       // sign user out
            console.log(response);
            console.log("User logged out.", response);
            router.push(href);                // re-direct back to passed in href, with /login as default
        } catch (error) {
            console.error("Logging out the user failed.", error);
        }
    };

    return (
        <>
            {/* Logout Button */}
            <button onClick={() => {setShowPopup(true)}} className="btn primary">Logout</button>

            {/* Confirmation Popup */}
            {showPopup && (
                <div>
                    <button onClick={logout}>
                        Yes
                    </button>
                    <button onClick={() => {setShowPopup(false)}}>
                        No
                    </button>
                </div>
            )}
        </>
    );
}