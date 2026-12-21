"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { nextLesson, useProgress } from "@/lib/progress";

/** /lesson always means "my next lesson". */
export default function LessonIndex() {
  const p = useProgress();
  const router = useRouter();
  const next = nextLesson(p);
  useEffect(() => {
    router.replace(next ? `/lesson/${next.id}` : "/paywall?from=wall");
  }, [next, router]);
  return <div className="flex-1" />;
}
