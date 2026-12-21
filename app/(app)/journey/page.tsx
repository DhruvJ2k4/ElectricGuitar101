"use client";

import { Suspense } from "react";
import { JourneyScreen } from "../../design/journey/journey-screen";
import { nextLesson, updateProgress, useProgress } from "@/lib/progress";

export default function JourneyPage() {
  const p = useProgress();
  const next = nextLesson(p);
  // The design map counts lessons without the song day; song day = lessons.length.
  const progress = next ? { chapter: next.chapter.number, lesson: next.index } : { chapter: 3, lesson: 0 };
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <JourneyScreen progress={progress} route={p.route} onRouteChange={(route) => updateProgress({ route })} />
    </Suspense>
  );
}
