"use client";

import { Suspense } from "react";
import { LessonPlayer } from "../../design/lesson/lesson-player";
import { PLAN, chapterSong, getLesson, planItem, runFor } from "@/lib/curriculum";
import { completeLesson, useProgress } from "@/lib/progress";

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
  const song = chapterSong(item.chapter, p.route, p.songPicks[item.chapter.id]);
  const nextSong = next ? chapterSong(next.chapter, p.route, p.songPicks[next.chapter.id]) : song;
  const label = (x: typeof item) => (x.songDay ? "Song day" : `Lesson ${x.index + 1}`);
  const firstOffer = id === "L0-01-setup" && !p.offerSeen && p.plan === "free";
  const nextHref = !next ? "/paywall?from=wall" : firstOffer ? "/paywall?from=lesson1" : "/today";

  return (
    <Suspense fallback={<div className="flex-1" />}>
      <LessonPlayer
        key={id}
        lesson={lesson}
        lessonLabel={label(item)}
        nextLabel={next ? `${label(next)}, ${next.title}` : "The Garage, Chapter 3"}
        nextPick={{ tier: 1, name: next?.chapter.id === item.chapter.id ? "First song" : "Bedroom stage", how: `play ${nextSong.title} at Slow tempo` }}
        run={runFor(song.id)}
        closeHref="/today"
        rigHref="/rig"
        nextHref={nextHref}
        earned={EARNS[id]}
        firstLesson={id === "L0-01-setup" && !p.signedIn}
        onFinish={(r) => completeLesson(id, r.minutes, r.xp)}
      />
    </Suspense>
  );
}
