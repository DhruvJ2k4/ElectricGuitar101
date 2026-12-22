"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PlayIcon } from "lucide-react";

/**
 * The lesson end when there is nothing to celebrate yet. If enough of the lesson
 * ran, it asks once whether the learner played along (we can't hear that reliably).
 * If they didn't, it says plainly that nothing was counted.
 */
export function LessonUncounted({
  stage,
  onAnswer,
  onClose,
  closeHref,
  skipHref,
}: {
  stage: "ask" | "none" | null;
  onAnswer: (played: boolean) => void;
  onClose: () => void;
  closeHref: string;
  skipHref?: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!stage) return;
    heading.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, onClose]);
  if (!stage) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="uncounted-title" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[rgba(9,8,11,0.985)] px-5 py-8">
      <div className="flex w-full max-w-[420px] flex-col items-center text-center">
        <h2 id="uncounted-title" ref={heading} tabIndex={-1} className="t-display text-[40px] outline-none sm:text-[48px]">
          {stage === "ask" ? "Did you play along?" : "Nothing counted this time."}
        </h2>
        <p className="mt-3 text-[16px] text-(--c-muted)">
          {stage === "ask" ? "Buzzes and missed notes count. Only watching doesn't." : "Minutes, XP and picks only count when you play."}
        </p>
        {stage === "ask" ? (
          <div className="mt-7 grid w-full grid-cols-2 gap-2">
            <button type="button" onClick={() => onAnswer(true)} className="btn btn-primary min-h-14 text-[17px]">
              Yes, I played
            </button>
            <button type="button" onClick={() => onAnswer(false)} className="btn btn-quiet min-h-14 text-[17px]">
              Not this time
            </button>
          </div>
        ) : (
          <div className="mt-7 flex w-full flex-col items-stretch gap-2">
            <button type="button" onClick={onClose} className="btn btn-primary min-h-14 text-[17px]">
              <PlayIcon aria-hidden className="size-5 fill-current" />
              Back to the lesson
            </button>
            <Link href={closeHref} className="btn btn-quiet min-h-12 text-[16px]">
              Leave for now
            </Link>
            {skipHref && (
              <Link href={skipHref} className="btn min-h-12 text-[15px] text-(--c-muted) hover:text-(--c-text)">
                Open the next lesson anyway
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
