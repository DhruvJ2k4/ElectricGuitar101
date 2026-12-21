import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Save your progress" };

/** Google sign-in lands with Supabase (W7). Until then, progress stays on this device. */
export default function SignInPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-1 flex-col justify-center gap-6 px-5">
      <h1 className="t-display text-[44px] sm:text-[60px]">Save your progress</h1>
      <p className="text-[17px] text-(--c-muted)">Google sign-in is coming in the next build. For now your lessons are saved on this device.</p>
      <button type="button" disabled className="btn btn-primary min-h-14 text-[17px] opacity-50">
        Continue with Google
      </button>
      <Link href="/today" className="btn min-h-12 text-(--c-muted)">
        Back to Today
      </Link>
    </div>
  );
}
