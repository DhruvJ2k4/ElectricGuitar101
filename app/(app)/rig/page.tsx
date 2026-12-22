import type { Metadata } from "next";
import { LearnerRig } from "../_components/learner-screens";

export const metadata: Metadata = { title: "Rig" };

export default function Page() {
  return <LearnerRig />;
}
