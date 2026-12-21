import type { Metadata } from "next";
import { Suspense } from "react";
import { Paywall } from "../_components/paywall";

export const metadata: Metadata = { title: "Plans" };

export default function PaywallPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Paywall />
    </Suspense>
  );
}
