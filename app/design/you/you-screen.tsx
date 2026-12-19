"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { CheckIcon, LockIcon } from "lucide-react";
import { Avatar } from "../_components/avatar";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { GUITARS, SAMPLE_GUITAR } from "../_theme";
import { cn } from "@/lib/utils";

const guitar = GUITARS[SAMPLE_GUITAR];

type Glyph = "fork" | "first" | "streak" | "riff" | "stage" | "clock" | "mute" | "hum";

const BADGES: { name: string; glyph: Glyph; earned?: string; how: string }[] = [
  { name: "Six in tune", glyph: "fork", earned: "Day 1, all six strings with the tuner", how: "" },
  { name: "First lesson", glyph: "first", earned: "Day 1, Setup, 21 playing minutes", how: "" },
  { name: "Seven days", glyph: "streak", how: "Practise 7 days in a row. Your rest day and the weekly freeze count." },
  { name: "First riff verified", glyph: "riff", how: "Pass a riff check with the mic listening, or self-check it honestly." },
  { name: "First stage", glyph: "stage", how: "Clear the Slow tier of your first song stage, around day 10." },
  { name: "Ten hours", glyph: "clock", how: "Play 10 hours in lessons. Only playing minutes count." },
  { name: "Clean chug", glyph: "mute", how: "Play palm-muted chugs on the low E that the app hears as clean." },
  { name: "Hum fixed", glyph: "hum", how: "Find and fix the hum in your rig using the noise check." },
];

// Sample learner on day 3: three days played so far, today still in progress.
const WEEK = [
  { d: "Mon", min: 18 },
  { d: "Tue", min: 22 },
  { d: "Wed", min: 6, today: true },
  { d: "Thu" },
  { d: "Fri" },
  { d: "Sat" },
  { d: "Sun", rest: true },
] as { d: string; min?: number; today?: boolean; rest?: boolean }[];

function BadgeGlyph({ g }: { g: Glyph }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (g) {
    case "fork":
      return <path {...p} d="M9 4 V12 A3 3 0 0 0 15 12 V4 M12 15 V21" />;
    case "first":
      return <path {...p} d="M5 18 L19 6 M5 6 h4 M15 18 h4 M12 3 v3 M12 18 v3" />;
    case "streak":
      return <path {...p} d="M5 6 V18 M9 6 V18 M13 6 V18 M17 6 V18 M3 15 L21 9" />;
    case "riff":
      return <path {...p} d="M3 15 C6 6 8 6 10 12 S14 18 16 10 S20 8 21 9" />;
    case "stage":
      return <path {...p} d="M4 20 L8 10 L12 15 L16 6 L20 20 Z" />;
    case "clock":
      return (
        <>
          <circle {...p} cx="12" cy="12" r="8" />
          <path {...p} d="M12 7 V12 L15 14" />
        </>
      );
    case "mute":
      return <path {...p} d="M4 9 h3 M4 12 h3 M4 15 h3 M10 9 h3 M10 12 h3 M10 15 h3 M16 9 h4 M16 12 h4 M16 15 h4" />;
    case "hum":
      return <path {...p} d="M3 12 C5 7 7 7 9 12 S13 17 15 12 S19 7 21 12 M5 20 L19 4" />;
  }
}

/** Guitar-pick silhouette, used as the badge shape. */
const PICK = "M32 60 C24 52 6 34 6 18 C6 8 16 4 32 4 C48 4 58 8 58 18 C58 34 40 52 32 60 Z";

export function YouScreen() {
  const reduced = usePrefersReducedMotion();
  const max = 30;
  const goal = 15;
  const total = WEEK.reduce((a, d) => a + (d.min ?? 0), 0);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-12 sm:px-6 lg:px-10 lg:pt-10">
      <div className="grid gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-10">
        {/* Player */}
        <section aria-labelledby="player-title" className="relative flex flex-col items-center text-center lg:items-start lg:text-left">
          <div className="relative w-full max-w-[340px] self-center">
            <div aria-hidden className="absolute inset-x-6 bottom-4 h-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--g-accent)_28%,transparent),transparent)] blur-xl" />
            <Avatar guitar={SAMPLE_GUITAR} title={`Your player holding an ${guitar.name} in ${guitar.finish.toLowerCase()}`} className="relative w-full" />
          </div>
          <h1 id="player-title" className="t-display mt-2 text-[44px] sm:text-[56px]">
            Sample learner
          </h1>
          <p className="mt-1 text-[16px] text-(--c-muted)">
            Day <span className="t-mono text-(--c-text)">3</span>, player level <span className="t-mono text-(--c-text)">2</span>
          </p>
          <dl className="mt-5 grid w-full grid-cols-2 gap-x-6 gap-y-3 border-t border-(--c-rule) pt-4 text-left text-[15px]">
            <div>
              <dt className="text-[13px] text-(--c-muted)">Guitar</dt>
              <dd className="font-semibold">
                {guitar.name}, {guitar.finish.toLowerCase()}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-(--c-muted)">Amp</dt>
              <dd className="font-semibold">Small practice amp</dd>
            </div>
            <div>
              <dt className="text-[13px] text-(--c-muted)">Longest streak</dt>
              <dd className="t-mono font-semibold">2 days</dd>
            </div>
            <div>
              <dt className="text-[13px] text-(--c-muted)">Stages cleared</dt>
              <dd className="t-mono font-semibold">0 of 4</dd>
            </div>
          </dl>
          <p className="mt-4 text-[14px] text-(--c-muted)">
            Your player wears the gear you told us about. Stage outfits unlock with song stages, never with money.{" "}
            <Link href="/design/rig" className="inline-flex min-h-11 items-center font-semibold text-(--g-accent) hover:underline">
              Change guitar on Rig
            </Link>
          </p>
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          {/* Minutes played */}
          <section aria-labelledby="minutes-title" className="panel p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id="minutes-title" className="t-head text-[22px]">
                  Minutes played this week
                </h2>
                <p className="text-[13px] text-(--c-muted)">Sample data. Only playing minutes count.</p>
              </div>
              <p className="t-mono text-[40px] leading-none font-semibold">
                {total}
                <span className="ml-1 text-[15px] font-normal text-(--c-muted)">min</span>
              </p>
            </div>
            <svg viewBox="0 0 700 260" className="mt-4 w-full" role="img" aria-label={`Minutes played: ${WEEK.map((d) => `${d.d} ${d.min ?? 0}`).join(", ")}. Daily goal ${goal} minutes.`}>
              <defs>
                <linearGradient id="bar-g" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0" stopColor={guitar.finishStops[2]} />
                  <stop offset="1" stopColor={guitar.finishStops[0]} />
                </linearGradient>
              </defs>
              {[0, 10, 20, 30].map((v) => (
                <g key={v}>
                  <line x1="44" x2="690" y1={210 - (v / max) * 180} y2={210 - (v / max) * 180} stroke="#2a272f" />
                  <text x="34" y={214 - (v / max) * 180} textAnchor="end" className="t-mono" fontSize="12" fill="var(--c-muted)">
                    {v}
                  </text>
                </g>
              ))}
              <line x1="44" x2="690" y1={210 - (goal / max) * 180} y2={210 - (goal / max) * 180} stroke="var(--c-text)" strokeDasharray="5 5" opacity="0.6" />
              <text x="690" y={202 - (goal / max) * 180} textAnchor="end" fontSize="12" fill="var(--c-text)">
                Goal 15
              </text>
              {WEEK.map((d, i) => {
                const x = 70 + i * 90;
                const h = ((d.min ?? 0) / max) * 180;
                return (
                  <g key={d.d}>
                    {d.min ? (
                      <motion.rect
                        x={x}
                        width="44"
                        rx="8"
                        fill={d.today ? "transparent" : "url(#bar-g)"}
                        stroke={d.today ? "var(--g-accent)" : "none"}
                        strokeWidth="2"
                        strokeDasharray={d.today ? "4 4" : undefined}
                        initial={reduced ? { y: 210 - h, height: h } : { y: 210, height: 0 }}
                        animate={{ y: 210 - h, height: h }}
                        transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                      />
                    ) : (
                      <rect x={x} y={206} width="44" height="4" rx="2" fill={d.rest ? "transparent" : "#2a272f"} stroke={d.rest ? "#4a4650" : "none"} strokeDasharray="3 3" />
                    )}
                    {d.min !== undefined && (
                      <text x={x + 22} y={200 - h} textAnchor="middle" className="t-mono" fontSize="14" fontWeight="600" fill="var(--c-text)">
                        {d.min}
                      </text>
                    )}
                    <text x={x + 22} y="236" textAnchor="middle" fontSize="13" fill={d.today ? "var(--c-text)" : "var(--c-muted)"} fontWeight={d.today ? 700 : 400}>
                      {d.d}
                    </text>
                    <text x={x + 22} y="254" textAnchor="middle" fontSize="11" fill="var(--c-muted)">
                      {d.today ? "today" : d.rest ? "rest" : ""}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="mt-2 text-[14px] text-(--c-muted)">Two days over goal so far. Today&apos;s bar is dashed until the lesson is done.</p>
          </section>

          {/* Badges */}
          <section aria-labelledby="badges-title">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="badges-title" className="t-head text-[22px]">
                Badges
              </h2>
              <p className="text-[14px] text-(--c-muted)">Earned by playing. Each one keeps the date and what you did.</p>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
              {BADGES.map((b, i) => {
                const earned = Boolean(b.earned);
                return (
                  <li key={b.name} className="flex flex-col items-center text-center">
                    <motion.div
                      initial={reduced || !earned ? false : { scale: 0.6, rotate: -12, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.3 + i * 0.08 }}
                      className="relative size-[76px]"
                    >
                      <svg viewBox="0 0 64 64" className="absolute inset-0 size-full" aria-hidden>
                        <defs>
                          <radialGradient id={`pick-${i}`} cx="0.4" cy="0.3" r="0.9">
                            <stop offset="0" stopColor={guitar.finishStops[0]} />
                            <stop offset="0.6" stopColor={guitar.finishStops[1]} />
                            <stop offset="1" stopColor={guitar.finishStops[2]} />
                          </radialGradient>
                        </defs>
                        <path
                          d={PICK}
                          fill={earned ? `url(#pick-${i})` : "transparent"}
                          stroke={earned ? "rgba(255,255,255,0.35)" : "#4a4650"}
                          strokeWidth="1.5"
                          strokeDasharray={earned ? undefined : "4 3"}
                        />
                      </svg>
                      <svg viewBox="0 0 24 24" className={cn("absolute top-[16px] left-1/2 size-7 -translate-x-1/2", earned ? "text-[#1a0d06]" : "text-(--c-muted)")} aria-hidden>
                        <BadgeGlyph g={b.glyph} />
                      </svg>
                      <span
                        className={cn(
                          "absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-(--c-ink)",
                          earned ? "bg-(--c-good) text-[#06210f]" : "bg-(--c-tolex-2) text-(--c-muted)",
                        )}
                        aria-hidden
                      >
                        {earned ? <CheckIcon className="size-3.5" strokeWidth={3} /> : <LockIcon className="size-3" />}
                      </span>
                    </motion.div>
                    <p className="mt-3 text-[15px] font-semibold">
                      {b.name}
                      <span className="sr-only">{earned ? ", earned" : ", locked"}</span>
                    </p>
                    <p className="mt-0.5 max-w-[24ch] text-[13px] leading-snug text-(--c-muted)">{earned ? b.earned : b.how}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
