import type { Metadata } from "next";
import { RigScreen } from "./rig-screen";

export const metadata: Metadata = { title: "Rig" };

export default function RigPage() {
  return <RigScreen />;
}
