import type { Metadata } from "next";
import { LabClient } from "./lab-client";

export const metadata: Metadata = {
  title: "Listening lab (W1 spike)",
  robots: { index: false, follow: false },
};

export default function LabPage() {
  return <LabClient />;
}
