import type { Metadata } from "next";
import { Suspense } from "react";
import { JourneyScreen } from "./journey-screen";

export const metadata: Metadata = { title: "Journey" };

export default function JourneyPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <JourneyScreen />
    </Suspense>
  );
}
