import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonPlayer } from "./lesson-player";

export const metadata: Metadata = { title: "Lesson player" };

export default function LessonPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <LessonPlayer />
    </Suspense>
  );
}
