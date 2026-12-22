"use client";

import { useBase } from "../_lib/base";
import Link from "next/link";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ChevronRightIcon, PlayIcon } from "lucide-react";
import { Art } from "../_components/art/art";
import { Avatar } from "../_components/avatar";
import { GuitarSvg } from "../_components/guitar-svg";
import { ToolIcons } from "../_components/tool-icons";
import { CURRENT, SIDE_QUESTS } from "../_data/journey";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { GUITAR_FILES } from "../_theme/art";
import { GUITARS, SAMPLE_GUITAR, type GuitarType } from "../_theme";
import { cn } from "@/lib/utils";

// Sample week for a learner on day 3. Sunday is their rest day.
type DayMark = "done" | "today" | "next" | "rest";
const WEEK: DayMark[] = ["done", "done", "today", "next", "next", "next", "rest"];
const STREAK = 2;

/** Streak as one compact element: a 7-segment meter plus the number. */
function StreakMeter({ streak = STREAK, week = WEEK }: { streak?: number; week?: DayMark[] }) {
  const base = useBase();
  const className = "flex min-h-11 items-center gap-2.5 rounded-full border border-(--c-rule) bg-(--c-tolex)/70 py-1.5 pr-4 pl-3";
  const meter = (
    <>
      <span aria-hidden className="flex h-5 items-end gap-[3px]">
        {week.map((s, i) => (
          <span
            key={i}
            className="w-[4px] rounded-full"
            style={{
              height: s === "rest" ? 6 : 8 + i * 1.6,
              background: s === "done" ? "var(--g-accent)" : s === "today" ? "color-mix(in oklab, var(--g-accent) 45%, transparent)" : "var(--c-rule-strong)",
            }}
          />
        ))}
      </span>
      <span className="text-[14px] whitespace-nowrap">
        <span className="t-mono text-[16px] font-semibold">{streak}</span> day streak
      </span>
    </>
  );
  // The You page behind it is a sample learner, so the real app only shows the meter.
  return base ? (
    <Link href={`${base}/you`} className={cn(className, "hover:border-(--c-rule-strong)")}>
      {meter}
    </Link>
  ) : (
    <div className={className}>{meter}</div>
  );
}

export interface TodayProps {
  /** The real app's next lesson; the preview shows the sample learner. */
  lesson?: { title: string; minutes: number };
  chapterN?: number;
  index?: number;
  streak?: number;
  week?: DayMark[];
  greeting?: string;
  /** The learner's own guitar. */
  guitar?: GuitarType;
  /** Replaces the lesson card when the free chapters are done. */
  doneCard?: ReactNode;
}

export function TodayScreen({ lesson = CURRENT.lesson, chapterN = CURRENT.chapter.n, index = CURRENT.index, streak, week, greeting = "Good evening.", doneCard, guitar: guitarId = SAMPLE_GUITAR }: TodayProps = {}) {
  const base = useBase();
  const reduced = usePrefersReducedMotion();
  const quest = SIDE_QUESTS[0];
  const guitar = GUITARS[guitarId];

  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col px-4 pt-5 pb-8 sm:px-6 lg:px-10 lg:pt-10">
      <div className="mb-5 flex items-center justify-between gap-3 lg:mb-7">
        <h1 className="t-display text-[34px] sm:text-[56px]">{greeting}</h1>
        <div className="flex items-center gap-2">
          <StreakMeter streak={streak} week={week} />
          {base && <Link
            href={`${base}/you`}
            aria-label={`Your profile: ${guitar.name}, ${guitar.finish.toLowerCase()}`}
            className="hidden size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#2b2730,#0d0c10)] ring-2 ring-(--g-accent) sm:flex"
          >
            <Avatar guitar={SAMPLE_GUITAR} variant="bust" className="size-12" />
          </Link>}
        </div>
      </div>

      {/* The one thing on this screen */}
      {doneCard ?? (
      <section
        aria-labelledby="lesson-title"
        className="relative isolate flex min-h-[390px] flex-col justify-end overflow-hidden rounded-[28px] border border-(--c-rule) bg-[linear-gradient(160deg,#15111a_0%,#0d0b0f_45%,#120c0a_100%)] p-6 sm:min-h-[480px] sm:p-9 lg:min-h-[max(540px,calc(100dvh-250px))] lg:p-12"
      >
        {/* Their guitar, lit from the amp. Photo art replaces the drawing when it lands. */}
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* amp glow on the guitar, a cool fill from the window side, haze moving through, film grain */}
          <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_78%_30%,color-mix(in_oklab,var(--g-accent)_30%,transparent),transparent_70%),radial-gradient(40%_50%_at_92%_100%,rgba(255,80,30,0.16),transparent_70%),radial-gradient(36%_40%_at_0%_0%,rgba(124,232,255,0.07),transparent_70%)]" />
          <div className="dz-haze absolute inset-[-20%]" />
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 60, rotate: -24 }}
            animate={{ opacity: 1, x: 0, rotate: -20 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-[-10%] right-[-40%] w-[135%] sm:top-[-4%] sm:right-[-14%] sm:w-[100%] lg:top-[10%] lg:right-[-6%] lg:w-[80%]"
          >
            <div className="relative aspect-[820/280]">
              <Art
                id={`guitars/${GUITAR_FILES[guitarId]}`}
                prefer={`guitars/${GUITAR_FILES[guitarId]}-cut`}
                knockout
                fit="contain"
                sizes="(min-width: 1024px) 60vw, 100vw"
                fallback={<GuitarSvg type={guitarId} />}
              />
            </div>
          </motion.div>
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(13,11,15,0.96)_28%,rgba(13,11,15,0.7)_52%,transparent_80%)] lg:bg-[linear-gradient(90deg,rgba(13,11,15,0.94)_28%,rgba(13,11,15,0.55)_55%,transparent_85%)]" />
          <div className="dz-grain-local absolute inset-0" />
        </div>

        <p className="text-[15px] text-(--c-muted)">
          Chapter {chapterN}, lesson {index + 1}
        </p>
        <h2 id="lesson-title" className="t-display mt-2 max-w-[12ch] text-[46px] sm:text-[68px] lg:text-[80px]">
          {lesson.title}
        </h2>
        <div className="mt-7 flex flex-wrap items-center gap-5">
          <Link
            href={`${base}/lesson`}
            className="btn btn-primary min-h-15 px-8 text-[19px]"
          >
            <PlayIcon aria-hidden className="size-5 fill-current" />
            Start
          </Link>
          <p className="t-mono text-[30px] leading-none font-semibold">
            {lesson.minutes}
            <span className="ml-1.5 text-[16px] font-normal text-(--c-muted)">min</span>
          </p>
        </div>
      </section>
      )}

      <div className="mt-3 flex flex-col gap-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        {/* Side quests aren't built: they all open the next lesson. Preview only. */}
        {base && <Link
          href={`${base}/journey#side-quests`}
          className="group flex min-h-12 min-w-0 items-center gap-3 rounded-full sm:flex-1 border border-(--c-rule) bg-(--c-tolex)/60 py-2 pr-3 pl-4 text-[15px] hover:border-(--c-rule-strong) sm:max-w-[460px]"
        >
          <span className="flex min-w-0 flex-1 flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-3">
            <span className="text-[12px] text-(--c-muted) sm:text-[15px]">Side quest</span>
            <span className="truncate font-semibold">{quest.title}</span>
          </span>
          <span className="t-mono text-[14px] text-(--c-muted)">{quest.minutes} min</span>
          <ChevronRightIcon aria-hidden className="size-4 text-(--c-muted) transition-transform group-hover:translate-x-0.5" />
        </Link>}
        <ToolIcons />
      </div>
    </div>
  );
}
