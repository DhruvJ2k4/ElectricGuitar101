"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, ChevronDownIcon, PlayIcon } from "lucide-react";
import { Avatar } from "../_components/avatar";
import { GoalRing } from "../_components/goal-ring";
import { JourneyStrip } from "../_components/journey-strip";
import { OneString } from "../_components/one-string";
import { ToolDock } from "../_components/tool-dock";
import { LESSON, SECTION_LABEL } from "../_data/lesson";
import { pluck, stringFreq } from "../_lib/audio";
import { GUITARS, SAMPLE_GUITAR } from "../_theme";
import { cn } from "@/lib/utils";

const guitar = GUITARS[SAMPLE_GUITAR];

// Sample week for a learner on day 3 (Wednesday). Sunday is their rest day.
const WEEK = [
  { d: "M", state: "done" },
  { d: "T", state: "done" },
  { d: "W", state: "today" },
  { d: "T", state: "next" },
  { d: "F", state: "next" },
  { d: "S", state: "next" },
  { d: "S", state: "rest" },
] as const;

const SECTION_TINT: Record<string, string> = {
  warmup: "#6f6a73",
  review: "#9a948c",
  "new-skill": "var(--g-accent)",
  apply: "var(--g-accent-2)",
  check: "#f3eee6",
  log: "#4a4650",
};

export function TodayScreen() {
  const [quick, setQuick] = useState(false);
  const total = LESSON.sections.reduce((a, s) => a + s.minutes, 0);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-10 sm:px-6 lg:px-10 lg:pt-10">
      {/* header */}
      <div className="mb-6 flex items-center justify-between gap-4 lg:mb-8">
        <div>
          <p className="text-[15px] text-(--c-muted)">
            Wednesday, <span className="t-mono text-(--c-text)">day 3</span>
          </p>
          <h1 className="t-display mt-1 text-[40px] sm:text-[56px]">Good evening.</h1>
        </div>
        <Link
          href="/design/you"
          className="flex min-h-11 items-center gap-3 rounded-full border border-(--c-rule) bg-(--c-tolex)/70 py-1 pr-4 pl-1 hover:border-(--g-accent)"
        >
          <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#2b2730,#0d0c10)] ring-2 ring-(--g-accent)">
            <Avatar guitar={SAMPLE_GUITAR} variant="bust" className="size-12" />
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-[14px] font-semibold">Sample learner</span>
            <span className="text-[12px] text-(--c-muted)">
              {guitar.name}, {guitar.finish.toLowerCase()}
            </span>
          </span>
          <span className="sr-only sm:hidden">Your profile</span>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Today's lesson: the one thing on this screen that matters */}
        <section aria-labelledby="lesson-title" className="panel relative overflow-hidden p-5 sm:p-7 lg:col-span-8 lg:row-span-2">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 -right-32 size-[460px] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--g-accent)_26%,transparent),transparent_65%)]"
          />
          <p className="text-[15px] text-(--c-muted)">
            Today&apos;s lesson <span className="t-mono">L1-01</span>
          </p>
          <h2 id="lesson-title" className="t-display mt-2 max-w-[14ch] text-[44px] sm:text-[64px] lg:text-[72px]">
            {LESSON.title}
          </h2>
          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
            {[
              ["Length", `${LESSON.durationMinutes} min`],
              ["Playing", `${LESSON.playingMinutes} min`],
              ["Click", "60 BPM"],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col">
                <dt className="text-[13px] text-(--c-muted)">{k}</dt>
                <dd className="t-mono text-[20px] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          {/* Proportional section bar: minutes per step */}
          <div className="mt-6" aria-label="Lesson steps and their minutes">
            <div className="flex h-2.5 gap-1 overflow-hidden rounded-full" aria-hidden>
              {LESSON.sections.map((s) => (
                <span key={s.type} style={{ flex: s.minutes, background: SECTION_TINT[s.type] }} className="rounded-full" />
              ))}
            </div>
            <ol className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-(--c-muted)">
              {LESSON.sections.map((s) => (
                <li key={s.type}>
                  {SECTION_LABEL[s.type]} <span className="t-mono">{s.minutes}m</span>
                </li>
              ))}
              <li className="sr-only">Total {total} minutes</li>
            </ol>
          </div>

          <div className="mt-6 border-t border-(--c-rule) pt-5">
            <p className="mb-2 text-[15px] font-semibold">New today: one finger per fret on low E</p>
            <OneString />
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/design/lesson"
              onClick={() => pluck(stringFreq(6), { gain: 0.6, tone: 0.7 })}
              className="btn btn-primary min-h-14 px-7 text-[18px]"
            >
              <PlayIcon aria-hidden className="size-5 fill-current" />
              Start lesson
            </Link>
            <button
              type="button"
              onClick={() => setQuick((v) => !v)}
              aria-expanded={quick}
              aria-controls="quick-plan"
              className="btn btn-quiet min-h-14"
            >
              Only 5 minutes?
              <ChevronDownIcon aria-hidden className={cn("size-4 transition-transform", quick && "rotate-180")} />
            </button>
          </div>
          <AnimatePresence initial={false}>
            {quick && (
              <motion.div
                id="quick-plan"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-4 border-l-2 border-(--g-accent) pl-4">
                  <ol className="flex flex-col gap-1 text-[15px]">
                    {LESSON.noTimeVariant.steps.map((s, i) => (
                      <li key={s} className="flex gap-3">
                        <span className="t-mono text-(--c-muted)">{i + 1}</span>
                        {s}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-2 text-[14px] text-(--c-muted)">Keeps your streak. The full lesson waits for tomorrow.</p>
                  <Link href="/design/lesson" className="btn btn-quiet mt-3">
                    Start the 5-minute version
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-6 max-w-[60ch] text-[15px] leading-relaxed text-(--c-muted)">
            <span className="font-semibold text-(--c-text)">Normal today: </span>
            {LESSON.whatsNormal.today}
          </p>
        </section>

        {/* Goal + streak */}
        <section aria-labelledby="goal-title" className="panel flex flex-col gap-5 p-5 lg:col-span-4">
          <h2 id="goal-title" className="sr-only">
            Daily goal and streak
          </h2>
          <div className="flex items-center gap-5">
            <GoalRing minutes={6} goal={15} guitar={SAMPLE_GUITAR} size={150} />
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-semibold">Daily goal</p>
              <p className="text-[14px] leading-snug text-(--c-muted)">6 minutes from this morning&apos;s tuning and warm-up. The lesson gets you past 15.</p>
            </div>
          </div>
          <div className="border-t border-(--c-rule) pt-4">
            <div className="flex items-baseline justify-between">
              <p className="text-[15px] font-semibold">
                Streak <span className="t-mono ml-1 text-[22px]">2</span> days
              </p>
              <p className="text-[13px] text-(--c-muted)">1 freeze left this week</p>
            </div>
            <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label="This week">
              {WEEK.map((w, i) => (
                <li key={i} className="flex flex-col items-center gap-1.5">
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full",
                      w.state === "done" && "bg-(--g-accent) text-[#140a00]",
                      w.state === "today" && "border-2 border-(--g-accent)",
                      w.state === "next" && "border border-(--c-rule-strong)",
                      w.state === "rest" && "border border-dashed border-(--c-rule-strong)",
                    )}
                  >
                    {w.state === "done" && <CheckIcon aria-hidden className="size-4" strokeWidth={3} />}
                    {w.state === "rest" && <span aria-hidden className="h-0.5 w-3 bg-(--c-muted)" />}
                  </span>
                  <span className="t-mono text-[12px] text-(--c-muted)" aria-hidden>
                    {w.d}
                  </span>
                  <span className="sr-only">
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][i]}:{" "}
                    {w.state === "done" ? "practised" : w.state === "today" ? "today, not yet" : w.state === "rest" ? "rest day" : "upcoming"}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <ToolDock className="lg:col-span-4" />

        <JourneyStrip className="lg:col-span-12" />
      </div>
      <p className="mt-6 text-[13px] text-(--c-muted)">Sample learner data for the concept preview.</p>
    </div>
  );
}
