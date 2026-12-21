import type { Metadata } from "next";
import { Taster } from "../_components/taster";

export const metadata: Metadata = { title: "Try it, no guitar needed" };

export default function TasterPage() {
  return <Taster />;
}
