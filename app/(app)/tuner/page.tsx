import type { Metadata } from "next";
import { TunerScreen } from "../../design/tuner/tuner-screen";

export const metadata: Metadata = { title: "Tuner" };

export default function Page() {
  return <TunerScreen />;
}
