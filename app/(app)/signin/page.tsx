import type { Metadata } from "next";
import { Suspense } from "react";
import { SignIn } from "../_components/sign-in";

export const metadata: Metadata = { title: "Save your progress" };

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <SignIn />
    </Suspense>
  );
}
