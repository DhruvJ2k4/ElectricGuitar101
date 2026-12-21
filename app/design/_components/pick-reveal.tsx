"use client";

import { useBase } from "../_lib/base";
import { authEnabled, signInWithGoogle } from "@/lib/supabase";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SHAPES, audioUnlocked, strum } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { QuickNote } from "./quick-note";
import { PickBadge, PICK_TIERS, type PickTier } from "./pick-badge";
import { cn } from "@/lib/utils";

/**
 * The one celebration in a session: a pick turns to face you, light runs across
 * it once, one chord rings. No confetti, no stacked rewards. Shown ONLY when
 * something new was earned (a new pick or tier, Dhruv D2); otherwise the lesson
 * ends on LessonComplete. If this was the learner's first lesson, the next
 * screen asks them to save their progress.
 */
export function PickReveal({
  open,
  tier,
  name,
  minutes,
  firstLesson = false,
  onClose,
  doneHref = "/design/today",
  lessonId,
}: {
  open: boolean;
  tier: PickTier;
  name: string;
  minutes: number;
  firstLesson?: boolean;
  onClose: () => void;
  doneHref?: string;
  /** For the optional Quick note (saved on this device). */
  lessonId?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<"reveal" | "save">("reveal");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const t = PICK_TIERS[tier];

  useEffect(() => {
    if (!open) return;
    // Sound lands as the pick turns face-on.
    const id = window.setTimeout(() => {
      if (!audioUnlocked() && !navigator.userActivation?.isActive) return;
      // One open E major downstroke, let ring: a real chord, not a jingle.
      strum(SHAPES.E, { gain: 0.75, tone: 0.55, seconds: 3, spread: 0.022 });
    }, reduced ? 0 : 520);
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, reduced, onClose]);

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
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[rgba(6,5,8,0.9)] px-5 py-8 backdrop-blur-md"
        >
          <AnimatePresence mode="wait" initial={false}>
            {stage === "reveal" ? (
              <motion.div
                key="reveal"
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="flex w-full max-w-[440px] flex-col items-center text-center"
              >
                <div
                  className="relative flex w-full items-center justify-center [perspective:900px]"
                  onPointerMove={(e) => {
                    if (reduced) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -14, y: ((e.clientX - r.left) / r.width - 0.5) * 18 });
                  }}
                  onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                >
                  <motion.div
                    aria-hidden
                    className="absolute size-[300px] rounded-full sm:size-[360px]"
                    style={{ background: `radial-gradient(circle, color-mix(in oklab, ${t.glow} 38%, transparent), transparent 68%)` }}
                    initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: reduced ? 0.2 : 0.9, delay: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.div
                    initial={reduced ? { opacity: 0 } : { opacity: 0, rotateY: -110, scale: 0.72, y: 24 }}
                    animate={{ opacity: 1, rotateY: tilt.y, rotateX: tilt.x, scale: 1, y: 0 }}
                    transition={
                      reduced
                        ? { duration: 0.25 }
                        : { type: "spring", stiffness: 110, damping: 14, mass: 0.9, delay: 0.15 }
                    }
                    className="relative w-[180px] sm:w-[220px]"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <PickBadge tier={tier} sheen={!reduced} label={`${name}, ${t.material.toLowerCase()} pick`} />
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: reduced ? 0 : 0.9 }}
                  className="mt-6 flex flex-col items-center"
                >
                  <p className="text-[15px] text-(--c-muted)">New pick</p>
                  <h2 id="reveal-title" ref={headingRef} tabIndex={-1} className="t-display mt-1 text-[44px] outline-none sm:text-[56px]">
                    {name}
                  </h2>
                  <p className="mt-2 text-[15px]">
                    {t.material} <span className="text-(--c-muted)">· {t.rarity}</span>
                  </p>
                  <p className="mt-5 text-[15px] text-(--c-muted)">
                    <span className="t-mono text-[20px] font-semibold text-(--c-text)">{minutes}</span> playing minutes today
                  </p>
                  {lessonId && <QuickNote lessonId={lessonId} className="mt-3 w-full max-w-[380px] [&>button]:self-center [&>div]:w-full" />}
                  {firstLesson ? (
                    <button type="button" onClick={() => setStage("save")} className="btn btn-primary mt-7 min-h-13 px-8 text-[17px]">
                      Keep it
                    </button>
                  ) : (
                    <Link href={doneHref} onClick={onClose} className="btn btn-primary mt-7 min-h-13 px-8 text-[17px]">
                      Done for today
                    </Link>
                  )}
                </motion.div>
              </motion.div>
            ) : (
              <SaveProgress key="save" doneHref={doneHref} onClose={onClose} pick />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Sign-in after lesson 1: Apple or Google only, no email form. Demo buttons. */
export function SaveProgress({
  doneHref,
  onClose,
  className,
  pick = false,
}: {
  doneHref: string;
  onClose?: () => void;
  className?: string;
  /** A pick was earned this session (mention it). */
  pick?: boolean;
}) {
  const [note, setNote] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  // In the real app: Google only for the beta, live once Supabase keys are set.
  const live = useBase() === "";
  const google = () => (live && authEnabled ? void signInWithGoogle(doneHref) : setNote("Google"));
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex w-full max-w-[400px] flex-col items-center text-center", className)}
    >
      <h2 id="reveal-title" ref={ref} tabIndex={-1} className="t-display text-[40px] outline-none sm:text-[48px]">
        Save your progress
      </h2>
      <p className="mt-3 text-[16px] text-(--c-muted)">So your {pick ? "pick, streak" : "streak"} and lesson 2 are here tomorrow.</p>
      <div className="mt-7 flex w-full flex-col gap-3">
        {!live && <button
          type="button"
          onClick={() => setNote("Apple")}
          className="btn min-h-13 w-full bg-white text-[16px] text-black hover:bg-white/90"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
            <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
          </svg>
          Continue with Apple
        </button>}
        <button
          type="button"
          onClick={google}
          className="btn min-h-13 w-full border border-(--c-rule-strong) bg-(--c-tolex-2) text-[16px] text-(--c-text) hover:border-(--c-muted)"
        >
          <svg aria-hidden viewBox="0 0 48 48" className="size-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          Continue with Google
        </button>
      </div>
      <p role="status" className="mt-3 min-h-6 text-[14px] text-(--c-muted)">
        {note ? (live ? `${note} sign-in is coming in the next build. Your lessons are saved on this device.` : `Concept preview: ${note} sign-in isn't connected yet.`) : ""}
      </p>
      <Link href={doneHref} onClick={onClose} className="mt-2 inline-flex min-h-11 items-center px-3 text-[15px] text-(--c-muted) underline-offset-4 hover:text-(--c-text) hover:underline">
        Not now
      </Link>
    </motion.div>
  );
}
