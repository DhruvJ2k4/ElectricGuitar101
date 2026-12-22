"use client";

import { useBase } from "../_lib/base";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeftIcon, CircleCheckIcon, HouseIcon, PlayIcon } from "lucide-react";
import { PluckStrings } from "../_components/pluck-strings";
import { Wordmark } from "../_components/shell";
import { authEnabled } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { guitarVars, type GuitarType } from "../_theme";
import type { AmpType, OnboardingArt } from "../_theme/art";
import { StepBackdrop } from "./backdrops";
import { AmpStep, GuitarStep, HomeStep, LevelStep, ListenStep, RhythmStep, TuneStep, type Level } from "./steps";

// Placement is handled later by test-outs on the journey, never in onboarding (Dhruv, round 3).
const ALL_STEPS = ["welcome", "level", "guitar", "amp", "listen", "tune", "rhythm", "home", "ready"] as const;
type Step = (typeof ALL_STEPS)[number];

/**
 * Preview only. "Listen" promises note feedback that isn't trustworthy yet, "tune"
 * says "In tune" about an on-screen peg, and "home" promises reminders that don't exist.
 */
const PREVIEW_ONLY = new Set<Step>(["listen", "tune", "home"]);

/** Single-question steps: tapping an answer moves on, so there is no Continue button. */
const TAP_ADVANCE = new Set<Step>(["level", "listen"]);

const SCENE: Record<Step, OnboardingArt> = {
  welcome: "welcome",
  level: "welcome",
  guitar: "guitar-pick",
  amp: "amp-pick",
  listen: "listen",
  tune: "tune",
  rhythm: "rhythm",
  home: "welcome",
  ready: "ready",
};

export interface Answers {
  level: Level | null;
  guitar: GuitarType;
  amp: AmpType | null;
  listen: "mic" | "interface" | "none" | null;
  tuned: boolean;
  goal: number;
  days: "daily" | "weekdays" | "weekends" | "custom";
  customDays: boolean[];
}

const INITIAL: Answers = {
  level: null,
  guitar: "s-style",
  amp: null,
  listen: null,
  tuned: false,
  goal: 20,
  days: "daily",
  customDays: [true, true, true, true, true, false, false],
};

export function OnboardingFlow({ onDone }: { onDone?: (a: Answers) => void } = {}) {
  const base = useBase();
  const STEPS = base ? ALL_STEPS : ALL_STEPS.filter((s) => !PREVIEW_ONLY.has(s));
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [a, setA] = useState<Answers>(INITIAL);
  const reduced = usePrefersReducedMotion();
  const heading = useRef<HTMLDivElement>(null);
  const step = STEPS[i];
  const set = (patch: Partial<Answers>) => setA((p) => ({ ...p, ...patch }));

  const go = (d: number) => {
    wantFocus.current = true;
    setDir(d);
    setI((v) => Math.max(0, Math.min(STEPS.length - 1, v + d)));
  };

  // Tap-to-advance: a beat to see the choice light up, then the next step.
  const advanceTimer = useRef(0);
  const advanceSoon = () => {
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => go(1), reduced ? 60 : 260);
  };
  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  // After a step change, move focus to the new heading once it has entered, so
  // screen readers hear where they are (not on first load).
  const wantFocus = useRef(false);

  const canNext: Record<Step, boolean> = {
    welcome: true,
    level: !!a.level,
    guitar: true,
    amp: !!a.amp,
    listen: !!a.listen,
    tune: true,
    rhythm: true,
    home: true,
    ready: true,
  };
  const nextLabel: Partial<Record<Step, string>> = {
    welcome: "Let's set up",
    tune: a.tuned ? "Next" : "Skip for now",
    home: "Done",
  };

  const variants = {
    enter: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d * 48, filter: "blur(6px)" }),
    center: { opacity: 1, x: 0, filter: "blur(0px)" },
    exit: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d * -48, filter: "blur(6px)" }),
  };

  let body: ReactNode = null;
  switch (step) {
    case "welcome":
      body = (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col items-start gap-5 lg:max-w-[900px]">
            <h1 tabIndex={-1} className="t-display text-[52px] outline-none sm:text-[88px] lg:text-[104px]">
              Plug in.
              <br />
              Play something real today.
            </h1>
            <p className="max-w-[40ch] text-[18px] text-(--c-muted)">Daily lessons on your own guitar and amp. About 20 minutes, mostly playing.</p>
          </div>
          <div className="-mx-4 sm:-mx-6 lg:-mx-10">
            <PluckStrings height={reduced ? 160 : 200} label="Strings: tap or drag to play" />
          </div>
        </div>
      );
      break;
    case "level":
      // One tap answers and moves on: no Continue for a single question.
      body = <LevelStep value={a.level} onChange={(level) => set({ level })} onPick={(level) => { set({ level }); advanceSoon(); }} />;
      break;
    case "guitar":
      body = <GuitarStep value={a.guitar} onChange={(guitar) => set({ guitar })} />;
      break;
    case "amp":
      body = <AmpStep value={a.amp} guitar={a.guitar} onChange={(amp) => set({ amp })} />;
      break;
    case "listen":
      body = <ListenStep value={a.listen} onChange={(listen) => set({ listen })} onPick={(listen) => { set({ listen }); advanceSoon(); }} onNone={() => { set({ listen: "none" }); go(1); }} />;
      break;
    case "tune":
      body = <TuneStep tuned={a.tuned} onTuned={() => set({ tuned: true })} />;
      break;
    case "rhythm":
      body = <RhythmStep a={a} set={set} />;
      break;
    case "home":
      body = <HomeStep />;
      break;
    case "ready":
      body = (
        <div className="flex flex-col items-center gap-4 pb-4 text-center">
          <p className="text-[16px] text-(--c-muted)">Chapter 1, lesson 1</p>
          <h1 tabIndex={-1} className="t-display text-[52px] outline-none sm:text-[84px]">
            Lesson 1 is ready.
          </h1>
          <p className="t-mono text-[34px] font-semibold">
            21<span className="ml-1.5 text-[18px] font-normal text-(--c-muted)">min</span>
          </p>
        </div>
      );
      break;
  }

  return (
    <div style={guitarVars(a.guitar)} className="relative isolate flex min-h-dvh flex-col">
      <StepBackdrop scene={SCENE[step]} />

      <header className="relative z-10 shrink-0">
        <div
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={i + 1}
          aria-valuetext={`Step ${i + 1} of ${STEPS.length}`}
          className="absolute inset-x-0 top-0 h-[3px] bg-white/[0.08]"
        >
          <motion.div className="h-full origin-left bg-(--g-accent)" initial={false} animate={{ scaleX: (i + 1) / STEPS.length }} transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }} />
        </div>
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-3 sm:px-6">
          {i > 0 ? (
            <button type="button" onClick={() => go(-1)} className="btn btn-icon text-(--c-muted) hover:text-(--c-text)" aria-label="Back">
              <ChevronLeftIcon aria-hidden className="size-6" />
            </button>
          ) : (
            <Wordmark className="pl-1" />
          )}
          {base && (
            <Link href="/design" className="inline-flex min-h-11 items-center px-3 text-[13px] text-(--c-muted) hover:text-(--c-text)">
              Concept preview
            </Link>
          )}
        </div>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-4 sm:px-6 lg:px-10">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            ref={heading}
            onAnimationComplete={(def) => {
              if (def !== "center" || !wantFocus.current) return;
              wantFocus.current = false;
              heading.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
            }}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduced ? 0.15 : 0.38, ease: [0.22, 1, 0.36, 1] }}
            className={cn("flex flex-1 flex-col pt-4 pb-6 sm:pt-8", step === "welcome" ? "justify-center" : step === "ready" ? "justify-end" : "justify-start lg:justify-center")}
          >
            {body}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* One primary action, always in the same place */}
      <footer className="sticky bottom-0 z-20 shrink-0 bg-[linear-gradient(0deg,rgba(6,5,8,0.95)_40%,transparent)] pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className={cn("mx-auto flex max-w-[1240px] items-center gap-3 px-4 sm:px-6 lg:px-10", step === "ready" ? "justify-center" : "justify-end")}>
          {step === "welcome" && (base || authEnabled) && (
            <span className="mr-auto hidden text-[14px] text-(--c-muted) sm:inline">
              Been here before? <span className="text-(--c-text)">Sign in after lesson 1.</span>
            </span>
          )}
          {step === "ready" ? (
            <div className="flex w-full max-w-[420px] flex-col items-stretch gap-2">
              <Link href={`${base}/lesson?first=1`} onClick={() => onDone?.(a)} className="btn btn-primary min-h-14 text-[18px]">
                <PlayIcon aria-hidden className="size-5 fill-current" />
                Start lesson 1
              </Link>
              <Link href={`${base}/today`} onClick={() => onDone?.(a)} className="btn min-h-12 text-[16px] text-(--c-muted) hover:text-(--c-text)">
                <HouseIcon aria-hidden className="size-4" />
                Not now, take me home
              </Link>
            </div>
          ) : TAP_ADVANCE.has(step) ? (
            <p className="min-h-13 py-3 text-[14px] text-(--c-muted)">Tap one to continue</p>
          ) : (
            <button
              type="button"
              onClick={() => go(1)}
              disabled={!canNext[step]}
              className="btn btn-primary min-h-13 min-w-[160px] px-7 text-[17px] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {step === "tune" && a.tuned && <CircleCheckIcon aria-hidden className="size-5" />}
              {nextLabel[step] ?? "Continue"}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
