"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon } from "lucide-react";
import { audioUnlocked, pluck, stringFreq } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { PickBadge, type PickTier } from "./pick-badge";
import { QuickNote } from "./quick-note";
import { SaveProgress } from "./pick-reveal";

/**
 * The quiet lesson end, used whenever nothing new was earned (Dhruv, D2): the
 * pick reveal is kept for real unlocks only. One soft note, the honest numbers,
 * what's next, and the next pick to work towards. No flip, no glow, no chord.
 */
export function LessonComplete({
  open,
  lessonId,
  lessonLabel,
  minutes,
  xp,
  next,
  nextPick,
  firstLesson = false,
  onClose,
  nextHref = "/design/journey",
}: {
  open: boolean;
  /** For the optional Quick note (saved on this device). */
  lessonId?: string;
  /** e.g. "Lesson 3" */
  lessonLabel: string;
  minutes: number;
  xp: number;
  /** Title of what comes next, shown as one line. */
  next?: string;
  /** The next pick to work towards: what it takes, in a few words. */
  nextPick?: { tier: PickTier; name: string; how: string };
  firstLesson?: boolean;
  onClose: () => void;
  nextHref?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<"done" | "save">("done");
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;
    // One soft, resolved note: the low E, let ring.
    // Not tied to a gesture when opened from a link (?end=1), so only if audio is already running.
    if (audioUnlocked() || navigator.userActivation?.isActive) pluck(stringFreq(6, 0), { gain: 0.3, tone: 0.45, seconds: 2.2 });
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reveal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[rgba(9,8,11,0.985)] px-5 py-8 backdrop-blur-md"
        >
          <AnimatePresence mode="wait" initial={false}>
            {stage === "done" ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex w-full max-w-[420px] flex-col items-center text-center"
              >
                <span aria-hidden className="flex size-14 items-center justify-center rounded-full border-2 border-(--c-good) text-(--c-good)">
                  <CheckIcon className="size-7" strokeWidth={2.75} />
                </span>
                <h2 id="reveal-title" ref={headingRef} tabIndex={-1} className="t-display mt-5 text-[40px] outline-none sm:text-[48px]">
                  {lessonLabel} done
                </h2>

                <dl className="mt-6 grid w-full grid-cols-2 border-y border-(--c-rule)">
                  <div className="flex flex-col items-center py-4">
                    <dt className="order-2 text-[14px] text-(--c-muted)">playing minutes</dt>
                    <dd className="t-mono order-1 text-[32px] leading-none font-semibold">{minutes}</dd>
                  </div>
                  <div className="flex flex-col items-center border-l border-(--c-rule) py-4">
                    <dt className="order-2 text-[14px] text-(--c-muted)">XP</dt>
                    <dd className="t-mono order-1 text-[32px] leading-none font-semibold text-(--c-muted)">+{xp}</dd>
                  </div>
                </dl>

                {next && (
                  <p className="mt-5 text-[16px] text-(--c-muted)">
                    Up next: <span className="text-(--c-text)">{next}</span>
                  </p>
                )}

                {nextPick && (
                  <div className="mt-4 flex items-center gap-3 text-left">
                    <span className="w-8 shrink-0">
                      <PickBadge tier={nextPick.tier} dim />
                    </span>
                    <p className="text-[14px] leading-snug text-(--c-muted)">
                      Next pick, <span className="text-(--c-text)">{nextPick.name}</span>: {nextPick.how}
                    </p>
                  </div>
                )}

                {lessonId && <QuickNote lessonId={lessonId} className="mt-4 w-full [&>button]:self-center [&>div]:w-full" />}

                {firstLesson ? (
                  <button type="button" onClick={() => setStage("save")} className="btn btn-primary mt-7 min-h-13 px-10 text-[17px]">
                    Next
                  </button>
                ) : (
                  <Link href={nextHref} onClick={onClose} className="btn btn-primary mt-7 min-h-13 px-10 text-[17px]">
                    Next
                  </Link>
                )}
              </motion.div>
            ) : (
              <SaveProgress key="save" doneHref={nextHref} onClose={onClose} />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
