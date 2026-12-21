"use client";

import { OnboardingFlow } from "../../design/onboarding/onboarding-flow";
import { updateProgress } from "@/lib/progress";

export default function StartPage() {
  return (
    <OnboardingFlow
      onDone={(a) =>
        updateProgress({
          onboarded: true,
          level: a.level === "beginner" ? "new" : a.level === "intermediate" ? "some" : a.level ? "back" : null,
          guitar: a.guitar,
          amp: a.amp,
        })
      }
    />
  );
}
