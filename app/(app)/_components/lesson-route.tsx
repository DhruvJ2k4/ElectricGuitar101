"use client";

import { Suspense } from "react";
import { LessonPlayer } from "../../design/lesson/lesson-player";
import { PLAN, getLesson, planItem, songDayTune } from "@/lib/curriculum";
import { completeLesson, learnerGuitar, useProgress } from "@/lib/progress";
import { authEnabled } from "@/lib/supabase";

/** Pick reveals: only where something new is earned (Dhruv, D2). */
const EARNS: Record<string, { tier: 1; name: string }> = {
  "L0-01-setup": { tier: 1, name: "First sound" },
  "L1-06-ch1-song-day": { tier: 1, name: "First song" },
  "L1-07-ch2-song-day": { tier: 1, name: "Bedroom stage" },
};

export function LessonRoute({ id }: { id: string }) {
  const p = useProgress();
  const lesson = getLesson(id)!;
  const item = planItem(id)!;
  const next = PLAN[PLAN.indexOf(item) + 1];
  const label = (x: typeof item) => (x.songDay ? "Song day" : `Lesson ${x.index + 1}`);
  const firstOffer = id === "L0-01-setup" && !p.offerSeen && p.plan === "free";
  const nextHref = !next ? "/paywall?from=wall" : firstOffer ? "/paywall?from=lesson1" : "/today";

  return (
    <Suspense fallback={<div className="flex-1" />}>
      <LessonPlayer
        key={id}
        lesson={lesson}
        lessonLabel={label(item)}
        nextLabel={next ? `${label(next)}, ${next.title}` : null}
        nextPick={next ? { tier: 1, name: next.chapter.number === 1 ? "First song" : "Bedroom stage", how: `play ${songDayTune(next.chapter)} on song day` } : null}
        closeHref="/today"
        rigHref="/rig"
        nextHref={nextHref}
        skipHref={next ? `/lesson/${next.id}` : undefined}
        earned={p.completed.includes(id) ? undefined : EARNS[id]}
        firstLesson={id === "L0-01-setup" && authEnabled && !p.signedIn}
        guitar={learnerGuitar(p)}
        onFinish={(r) => completeLesson(id, r.minutes, r.xp)}
      />
    </Suspense>
  );
}
