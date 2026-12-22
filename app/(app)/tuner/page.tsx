import type { Metadata } from "next";
import { LearnerTuner } from "../_components/learner-screens";

export const metadata: Metadata = { title: "Tuner" };

export default function Page() {
  return <LearnerTuner />;
}
