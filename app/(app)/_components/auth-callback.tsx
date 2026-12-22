"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/safe-next";
import { supabase } from "@/lib/supabase";
import { startSync } from "@/lib/sync";

export function AuthCallback() {
  const params = useSearchParams();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const sb = supabase();
    const code = params.get("code");
    const next = safeNext(params.get("next"));
    if (!sb || !code) {
      router.replace(next);
      return;
    }
    startSync();
    sb.auth.exchangeCodeForSession(code).then(({ error }) => {
      if (error) setFailed(true);
      else router.replace(next);
    });
  }, [params, router]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-[520px] flex-1 flex-col justify-center gap-4 px-5">
      {failed ? (
        <>
          <h1 className="t-display text-[40px]">Sign-in didn&apos;t finish.</h1>
          <p className="text-[17px] text-(--c-muted)">Your lessons are still saved on this device.</p>
          <Link href="/signin" className="btn btn-primary min-h-13 self-start px-7">
            Try again
          </Link>
        </>
      ) : (
        <p className="text-[17px] text-(--c-muted)">Signing you in…</p>
      )}
    </div>
  );
}
