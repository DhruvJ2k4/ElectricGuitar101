import type { Metadata } from "next";
import { TunerScreen } from "./tuner-screen";

export const metadata: Metadata = { title: "Tuner" };

export default function TunerPage() {
  return <TunerScreen />;
}
