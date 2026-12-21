import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCallback } from "../../_components/auth-callback";

export const metadata: Metadata = { title: "Signing in" };

export default function CallbackPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <AuthCallback />
    </Suspense>
  );
}
