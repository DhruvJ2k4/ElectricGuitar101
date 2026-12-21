import type { Metadata } from "next";
import { RigScreen } from "../../design/rig/rig-screen";

export const metadata: Metadata = { title: "Rig" };

export default function Page() {
  return <RigScreen />;
}
