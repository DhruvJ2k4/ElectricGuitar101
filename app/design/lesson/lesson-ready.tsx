"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PlayIcon,
  RotateCcwIcon,
  SkipForwardIcon,
  Volume2Icon,
} from "lucide-react";
import { TabStaff, type TabHandle } from "../_components/tab-staff";
import type { Exercise } from "../_data/lesson";
import {
  audibleNow,
  audioUnlocked,
  click,
  ensureAudio,
  pluck,
  stringFreq,
  uiTick,
} from "../_lib/audio";
import { BeatClock } from "../_lib/clock";
import { fretFraction, r2 } from "../_lib/music";
import { cn } from "@/lib/utils";

/**
 * Lesson ready screen (founder decision v7). A learner may open the lesson without
 * the guitar in hand, so nothing starts on its own except a short "watch it first"
 * demo: one bar of count-in, then the part once through at lesson tempo with the
 * playhead on the tab and the finger on a 12-TET neck (about 12 s at 60 BPM).
 * Replayable and skippable. The lesson only runs after "I've got my guitar, start";
 * hands-free auto-advance applies from that tap on.
 *
 * Autoplay rules: audio only starts without a tap if the page already has user
 * activation (arriving from Today or the journey). A cold load plays the picture
 * silently and offers "Play with sound".
 */

type Phase = "idle" | "count" | "play" | "done";
type Beat = { index: number; time: number; secondsPerBeat: number };
const COUNT = ["Listen", "3", "2", "1"];

export interface OutlineItem {
  label: string;
  minutes: number;
  note?: string;
}

export function LessonReady({
  exercise,
  bpm,
  lessonLabel,
  minutes,
  outline,
  reduced,
  onStart,
}: {
  exercise: Exercise;
  bpm: number;
  lessonLabel: string;
  minutes: number;
  outline: OutlineItem[];
  reduced: boolean;
  onStart: () => void;
}) {
  const total = exercise.bars * 4;
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [silent, setSilent] = useState(false);
  const [beatsPerRow, setBeatsPerRow] = useState(8);
  const tabRef = useRef<TabHandle>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const clock = useRef<BeatClock | null>(null);
  const raf = useRef(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setBeatsPerRow(e.contentRect.width < 560 ? 4 : 8),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stop = useCallback(() => {
    clock.current?.stop();
    clock.current = null;
    cancelAnimationFrame(raf.current);
    tabRef.current?.setPlayhead(null);
  }, []);

  /** Run the demo. `withSound` false = picture only on the wall clock (no audio allowed yet). */
  const run = useCallback(
    (withSound: boolean) => {
      stop();
      const spb = 60 / bpm;
      let current: (now: number) => Beat | null;
      let nowFn: () => number;
      if (withSound && ensureAudio()) {
        const c = new BeatClock(
          () => bpm,
          (b) => {
            if (b.index < 4) click(b.time, b.index === 0, 0.4);
            else if (b.index < 4 + total) {
              const pos = b.index - 4;
              click(b.time, pos % 4 === 0, 0.28);
              exercise.notes
                .filter((n) => n.beat === pos)
                .forEach((n) =>
                  pluck(stringFreq(n.string, n.fret), {
                    when: b.time,
                    gain: 0.55,
                    tone: 0.72,
                  }),
                );
            } else c.stop(); // one pass is the whole demo
          },
        );
        if (!c.start()) return;
        clock.current = c;
        current = (now) => c.current(now);
        nowFn = audibleNow;
        setSilent(false);
      } else {
        const t0 = performance.now() / 1000 + 0.15;
        current = (now) => {
          const i = Math.floor((now - t0) / spb);
          return i < 0
            ? null
            : { index: i, time: t0 + i * spb, secondsPerBeat: spb };
        };
        nowFn = () => performance.now() / 1000;
        setSilent(true);
      }
      setPhase("count");
      setCount(0);
      setActive(null);
      let lastIdx = -1;
      const loop = () => {
        const now = nowFn();
        const b = current(now);
        if (b && b.index >= 4 + total) {
          tabRef.current?.setPlayhead(null);
          setActive(null);
          setPhase("done");
          clock.current?.stop();
          return;
        }
        if (b && b.index !== lastIdx) {
          lastIdx = b.index;
          if (b.index < 4) setCount(b.index);
          else {
            setPhase("play");
            setActive(b.index - 4);
          }
        }
        if (b && b.index >= 4) {
          const frac = Math.min(1, (now - b.time) / b.secondsPerBeat);
          tabRef.current?.setPlayhead(b.index - 4 + (reduced ? 0.5 : frac));
        }
        raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);
    },
    [bpm, exercise, reduced, stop, total],
  );

  // Auto-play once, a moment after the screen settles.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const nav = navigator as Navigator & {
        userActivation?: { hasBeenActive: boolean };
      };
      run(audioUnlocked() || nav.userActivation?.hasBeenActive === true);
    }, 700);
    return () => {
      window.clearTimeout(id);
      stop();
    };
  }, [run, stop]);

  const skip = () => {
    uiTick();
    stop();
    setActive(null);
    setPhase("done");
  };

  const start = () => {
    stop();
    ensureAudio(); // this tap unlocks audio for the hands-free count-ins that follow
    onStart();
  };

  const playing = phase === "count" || phase === "play";
  const seconds = Math.round(((4 + total) * 60) / bpm);
  const status =
    phase === "count"
      ? "Count-in, then the part once through"
      : phase === "play"
        ? `Beat ${(active ?? 0) + 1} of ${total}`
        : phase === "done"
          ? "That's the whole part."
          : "Starting the demo";
  const note =
    active === null
      ? null
      : (exercise.notes.find((n) => n.beat === active) ?? null);

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 flex-col gap-4 px-4 pt-4 pb-3 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_auto] lg:content-center lg:gap-x-12 lg:gap-y-0 lg:px-10 lg:pt-8">
      <div className="lg:col-start-2 lg:row-start-1 lg:self-end">
        <p className="text-[14px] text-(--c-muted)">
          {lessonLabel} · about {minutes} min
        </p>
        <h1
          id="ready-title"
          tabIndex={-1}
          className="t-display mt-1 text-[30px] outline-none sm:text-[44px]"
        >
          Watch it first.
        </h1>
        <p className="mt-1.5 max-w-[42ch] text-[15px] leading-snug text-(--c-muted) sm:mt-2 sm:text-[17px]">
          Today&apos;s new part, the{" "}
          <span className="font-semibold text-(--c-text)">{exercise.name}</span>
          , at {bpm} BPM. Nothing else starts until you say so.
        </p>
      </div>

      {/* The demo stage: the one hero on this screen */}
      <section
        aria-labelledby="demo-title"
        className="panel flex min-h-0 flex-col gap-2 p-3 [backdrop-filter:none] sm:p-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center"
      >
        <div className="flex items-center justify-between gap-3 px-1">
          <p
            id="demo-title"
            className="min-w-0 truncate text-[14px] text-(--c-muted)"
          >
            <span className="font-semibold text-(--c-text)">Demo</span> ·{" "}
            {exercise.name} · {seconds} s
          </p>
          <span className="flex-1" />
          {silent && playing && (
            <button
              type="button"
              onClick={() => run(true)}
              className="btn btn-quiet shrink-0 px-3 text-[14px]"
            >
              <Volume2Icon aria-hidden className="size-4" />
              <span className="sr-only sm:not-sr-only">Play with</span> sound
            </button>
          )}
          {/* One button that changes role, so keyboard focus stays put */}
          <button
            type="button"
            onClick={playing ? skip : () => run(true)}
            className="btn btn-quiet shrink-0 px-4 text-[14px]"
          >
            {playing ? (
              <SkipForwardIcon aria-hidden className="size-4" />
            ) : (
              <RotateCcwIcon aria-hidden className="size-4" />
            )}
            {playing ? "Skip demo" : "Watch again"}
          </button>
        </div>
        <div ref={wrap} className="relative w-full py-1">
          <TabStaff
            exercise={exercise}
            beatsPerRow={beatsPerRow}
            activeBeat={active}
            loop={{ a: 0, b: total, on: false }}
            handleRef={tabRef}
          />
          {phase === "count" && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-[rgba(9,8,11,0.7)]"
            >
              <span
                key={count}
                className={cn(
                  "t-display text-(--g-accent)",
                  count === 0 ? "text-[34px]" : "text-[72px]",
                )}
              >
                {COUNT[count]}
              </span>
            </div>
          )}
        </div>
        <DemoNeck
          compact={beatsPerRow === 4}
          exercise={exercise}
          active={
            note
              ? { string: note.string, fret: note.fret, finger: note.finger }
              : null
          }
        />
        <div className="flex min-h-11 flex-wrap items-center gap-2 border-t border-(--c-rule) px-1 pt-2">
          <p className="text-[14px]" aria-live="polite">
            <span
              className={cn(
                "mr-2 inline-block size-2 rounded-full align-middle",
                playing ? "bg-(--g-accent)" : "border border-(--c-muted)",
              )}
              aria-hidden
            />
            {status}
            {note && (
              <span className="text-(--c-muted)">
                {" "}
                ·{" "}
                {note.fret === 0
                  ? "open string"
                  : `fret ${note.fret}, finger ${note.finger}`}
              </span>
            )}
          </p>
        </div>
      </section>

      {/* Laptop: outline and start under the intro (after the stage in tab order) */}
      <div className="hidden lg:col-start-2 lg:row-start-2 lg:block lg:self-start">
        <ol
          className="mt-6 flex flex-col border-t border-(--c-rule) lg:flex"
          aria-label="Today's parts"
        >
          {outline.map((o, i) => (
            <li
              key={o.label}
              className="flex items-baseline gap-3 border-b border-(--c-rule) py-2.5 text-[15px]"
            >
              <span className="t-mono w-4 text-(--c-muted)">{i + 1}</span>
              <span className="flex-1 font-semibold">
                {o.label}
                {o.note && (
                  <span className="font-normal text-(--c-muted)">
                    {" "}
                    · {o.note}
                  </span>
                )}
              </span>
              <span className="t-mono text-(--c-muted)">{o.minutes} min</span>
            </li>
          ))}
        </ol>

        <div className="mt-6">
          <StartButton onClick={start} />
          <StartNote />
        </div>
      </div>

      {/* Phone: the start button stays in reach at the bottom */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-auto border-t border-white/[0.06] bg-[rgba(9,8,11,0.95)] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6 lg:hidden">
        <StartButton onClick={start} />
        <StartNote />
      </div>
    </div>
  );
}

function StartButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn btn-primary min-h-16 w-full px-6 text-[19px]"
    >
      <PlayIcon aria-hidden className="size-5 fill-current" />
      I&apos;ve got my guitar, start
    </button>
  );
}

function StartNote() {
  return (
    <p className="mt-2 text-center text-[14px] leading-snug text-(--c-muted) lg:text-left">
      <span className="lg:hidden">
        You&apos;ll tune first, then each part runs by itself.
      </span>
      <span className="hidden lg:inline">
        You&apos;ll tune first. From then on each part counts you in and moves
        on by itself. Tap anywhere to pause.
      </span>
    </p>
  );
}

/**
 * A short stretch of neck (nut to fret 5) at 12-TET spacing: fret n sits at
 * scale × (1 − 2^(−n/12)). The sounding note shows as a dot with its finger number;
 * an open string lights the string and marks the nut. Shape and number carry the
 * cue, not colour alone.
 */
function DemoNeck({
  exercise,
  active,
  compact,
}: {
  exercise: Exercise;
  active: { string: number; fret: number; finger: number } | null;
  compact: boolean;
}) {
  const maxFret = Math.max(5, ...exercise.notes.map((n) => n.fret + 1));
  // Phone: a shorter viewBox so the neck, its labels and the finger dot stay readable.
  const W = compact ? 620 : 1000;
  const H = compact ? 170 : 150;
  const label = compact ? 24 : 15;
  const extra = compact ? 14 : 0; // room for the larger fret numbers under the neck
  const nut = 56;
  const span = W - nut - 16;
  const scale = span / fretFraction(maxFret + 0.35);
  const fx = (n: number) => r2(nut + scale * fretFraction(n));
  const top = 22;
  const gap = (H - 2 * top) / 5;
  const sy = (s: number) => r2(top + (s - 1) * gap); // string 1 (high e) at the top, as on tab
  const dotX = (f: number) => r2((fx(f - 1) + fx(f)) / 2);
  return (
    <svg
      viewBox={`0 0 ${W} ${H + extra}`}
      className="w-full"
      role="img"
      aria-label={`Neck, nut to fret ${maxFret}${active ? (active.fret ? `, string ${active.string} fret ${active.fret} finger ${active.finger}` : `, open string ${active.string}`) : ""}`}
    >
      <defs>
        <linearGradient id="neck-wood" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2a1c14" />
          <stop offset="1" stopColor="#1a110c" />
        </linearGradient>
      </defs>
      <rect
        x={nut}
        y={top - 12}
        width={W - nut - 6}
        height={H - 2 * top + 24}
        rx="6"
        fill="url(#neck-wood)"
      />
      {[3, 5]
        .filter((f) => f <= maxFret)
        .map((f) => (
          <circle
            key={f}
            cx={dotX(f)}
            cy={H / 2}
            r="7"
            fill="#d8cbb4"
            opacity="0.28"
          />
        ))}
      {Array.from({ length: maxFret }, (_, i) => i + 1).map((f) => (
        <g key={f}>
          <rect
            x={fx(f) - 2}
            y={top - 12}
            width="4"
            height={H - 2 * top + 24}
            fill="#b9b3a8"
            opacity="0.75"
          />
          <text
            x={dotX(f)}
            y={H - 1 + extra}
            textAnchor="middle"
            fontSize={label}
            fill="var(--c-muted)"
            className="t-mono"
          >
            {f}
          </text>
        </g>
      ))}
      <rect
        x={nut - 8}
        y={top - 12}
        width="10"
        height={H - 2 * top + 24}
        rx="2"
        fill="#e9e2d2"
      />
      {[1, 2, 3, 4, 5, 6].map((s) => {
        const on = active?.string === s;
        return (
          <g key={s}>
            <line
              x1={nut - 40}
              x2={W - 6}
              y1={sy(s)}
              y2={sy(s)}
              stroke={on ? "var(--g-accent)" : "#cfc8bc"}
              strokeWidth={0.9 + s * 0.38}
              opacity={on ? 1 : 0.7}
            />
            <text
              x={14}
              y={sy(s) + 5}
              fontSize={label}
              fill={on ? "var(--c-text)" : "var(--c-muted)"}
              className="t-mono"
            >
              {["e", "B", "G", "D", "A", "E"][s - 1]}
            </text>
          </g>
        );
      })}
      {active && active.fret === 0 && (
        <g>
          <circle
            cx={nut - 26}
            cy={sy(active.string)}
            r="12"
            fill="none"
            stroke="var(--g-accent)"
            strokeWidth="3"
          />
          <text
            x={nut - 26}
            y={sy(active.string) + 5}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="var(--c-text)"
          >
            0
          </text>
        </g>
      )}
      {active && active.fret > 0 && (
        <g>
          <circle
            cx={dotX(active.fret)}
            cy={sy(active.string)}
            r="17"
            fill="var(--g-accent)"
          />
          <text
            x={dotX(active.fret)}
            y={sy(active.string) + 6}
            textAnchor="middle"
            fontSize="17"
            fontWeight="800"
            fill="#140a00"
          >
            {active.finger}
          </text>
        </g>
      )}
    </svg>
  );
}
