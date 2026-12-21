"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useProgress } from "@/lib/progress";
import { authEnabled, signInWithGoogle, signOut } from "@/lib/supabase";

/** Google only for the beta (Apple before launch). */
export function SignIn() {
  const p = useProgress();
  const next = useSearchParams().get("next") ?? "/today";
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-1 flex-col justify-center gap-6 px-5">
      <h1 className="t-display text-[44px] sm:text-[60px]">{p.signedIn ? "You're signed in." : "Save your progress"}</h1>
      <p className="text-[17px] text-(--c-muted)">
        {p.signedIn
          ? "Your lessons follow you to any device you sign in on."
          : authEnabled
            ? "Sign in so your lessons, streak and songs follow you between phone and laptop."
            : "Google sign-in is coming in the next build. For now your lessons are saved on this device."}
      </p>
      {p.signedIn ? (
        <button type="button" onClick={() => void signOut()} className="btn btn-quiet min-h-13 self-start px-6">
          Sign out
        </button>
      ) : (
        <button type="button" disabled={!authEnabled} onClick={() => void signInWithGoogle(next)} className="btn btn-primary min-h-14 text-[17px] disabled:opacity-50">
          <svg aria-hidden viewBox="0 0 48 48" className="size-5">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          Continue with Google
        </button>
      )}
      <Link href="/today" className="btn min-h-12 text-(--c-muted)">
        Back to Today
      </Link>
    </div>
  );
}
