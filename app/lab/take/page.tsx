import type { Metadata } from "next";
import { TakeClient } from "./take-client";

export const metadata: Metadata = {
  title: "Record over the band (lab)",
  robots: { index: false, follow: false },
};

export default function TakePage() {
  return <TakeClient />;
}
