"use client";

import { RigScreen } from "../../design/rig/rig-screen";
import { TunerScreen } from "../../design/tuner/tuner-screen";
import { learnerGuitar, useProgress } from "@/lib/progress";

/** Shared screens, opened on the guitar the learner picked in setup. */
export function LearnerTuner() {
  return <TunerScreen guitar={learnerGuitar(useProgress())} />;
}

export function LearnerRig() {
  const guitar = learnerGuitar(useProgress());
  return <RigScreen key={guitar} initialGuitar={guitar} />;
}
