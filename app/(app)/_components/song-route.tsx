"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LessonPlayer } from "../../design/lesson/lesson-player";
import { FREE_LIBRARY_SONGS, runFor, songLesson } from "@/lib/curriculum";
import { completeLesson, useProgress } from "@/lib/progress";

export function SongRoute({ id }: { id: string }) {
  const p = useProgress();
  const router = useRouter();
  const locked = p.plan === "free" && !FREE_LIBRARY_SONGS.includes(id);
  useEffect(() => {
    if (locked) router.replace("/paywall?from=song");
  }, [locked, router]);
  if (locked) return <div className="flex-1" />;
  const lesson = songLesson(id)!;
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <LessonPlayer
        key={id}
        lesson={lesson}
        lessonLabel="Library song"
        nextLabel="Back to the Library"
        nextPick={{ tier: 1, name: "First song", how: "finish a free song at Slow" }}
        run={runFor(id)}
        closeHref="/library"
        rigHref="/rig"
        nextHref="/library"
        onFinish={(r) => completeLesson(lesson.id, r.minutes, r.xp)}
      />
    </Suspense>
  );
}
