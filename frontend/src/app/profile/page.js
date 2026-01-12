'use client'

import { useUser } from "@components/UserContext.js"
import { useEffect } from "react"
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSquareCheck } from "@fortawesome/free-regular-svg-icons";
import Image from "next/image";
import Link from "next/link";

export default function Profile() {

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

    return (
    <>
      {/* Header */}
      <header className="grid place-items-center gap-4 min-h-[10vh]">
        <h1 className="text-2xl font-semibold">
          User Profile – {user.displayName ? user.displayName : "Display Name Not Set"}
        </h1>
      </header>

      {/* Main content grid */}
      <main className="grid grid-cols-1 md:grid-cols-2 gap-4 m-0">

        {/* Profile image */}
        <section className="grid place-items-center gap-4 min-h-[10vh]">
            <Image
                src="/user_default_image.png"
                alt={`Picture of ${user.displayName || "Display Name Not Set"}`}
                width={160}
                height={160}
                className="w-40 h-40 rounded-full border-2 border-[var(--accent)] object-cover"
            />
        </section>

        {/* User properties */}
        <section className="grid grid-cols-[auto_auto] gap-4">

          {/* Verified row */}
          <div className="flex items-center gap-2 col-span-2 text-[var(--accent)] font-semibold">
            <FontAwesomeIcon icon={faSquareCheck} className="text-[var(--accent)]" />
            <span>Verified User</span>
          </div>

          {/* UID */}
          <div className="contents">
            <span className="font-bold justify-self-start">UID:</span>
            <span className="justify-self-start">{user.uid}</span>
          </div>

          {/* Email */}
          <div className="contents">
            <span className="font-bold justify-self-start">Email:</span>
            <span className="justify-self-start">{user.email}</span>
          </div>

          {/* Provider */}
          <div className="contents">
            <span className="font-bold justify-self-start">Sign-in Provider:</span>
            <span className="justify-self-start">{user.provider}</span>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="grid place-items-center gap-4 min-h-[10vh]">
        <Link href="/dashboard" className="text-[var(--accent)] hover:underline font-medium">
            Back to Dashboard
        </Link>
      </footer>
    </>
  );
}