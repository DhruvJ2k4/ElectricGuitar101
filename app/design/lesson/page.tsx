import type { Metadata } from "next";
import { LessonPlayer } from "./lesson-player";

export const metadata: Metadata = { title: "Lesson player" };

export default function LessonPage() {
  return <LessonPlayer />;
}
