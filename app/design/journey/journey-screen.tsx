"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { Art } from "../_components/art/art";
import { Sheet } from "../_components/sheet";
import { WorldCanvas } from "../_components/world-canvas/world-canvas";
import { CURRENT, PHASES, SIDE_QUESTS, type Chapter, type JourneyLesson } from "../_data/journey";
import { chime, pluck, stringFreq } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { r2 } from "../_lib/music";
import { SONG_COVER } from "../_theme/art";
import { WORLDS, worldVars } from "../_theme/worlds";
import { cn } from "@/lib/utils";

const VB_W = 360; // path coordinates; nodes are placed in % so the column can flex
const STEP = 104;
const TOP = 56;
const KEY_GAP = 36;

function layout(chapter: Chapter, flip: boolean) {
  const amp = 96;
  const pts = chapter.lessons.map((_, i) => ({
    x: r2(VB_W / 2 + Math.sin((i + 1) * 1.15) * amp * (flip ? -1 : 1)),
    y: TOP + i * STEP,
  }));
  const key = { x: VB_W / 2, y: TOP + chapter.lessons.length * STEP + KEY_GAP };
  return { pts, key, height: key.y + 120 };
}

/** Smooth path through points (Catmull-Rom as cubic Béziers). */
function smooth(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: r2(p1.x + (p2.x - p0.x) / 6), y: r2(p1.y + (p2.y - p0.y) / 6) };
    const c2 = { x: r2(p2.x - (p3.x - p1.x) / 6), y: r2(p2.y - (p3.y - p1.y) / 6) };
    d += ` C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
  }
  return d;
}

function ChapterPath({
  chapter,
  flip,
  future,
  openId,
  setOpenId,
  onTestOut,
}: {
  chapter: Chapter;
  flip: boolean;
  future: boolean;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  onTestOut: (c: Chapter) => void;
}) {
  const reduced = usePrefersReducedMotion();
  const { pts, key, height } = layout(chapter, flip);
  const all = [...pts, key];
  const doneUntil = chapter.lessons.findIndex((l) => l.state !== "done");
  const reached = doneUntil === -1 ? all.length - 1 : doneUntil;
  const song = chapter.song;
  const world = WORLDS[song.world];
  const cover = SONG_COVER[song.title];

  const tap = (i: number) => {
    // Every node is a note: the path climbs the low E string, one fret per lesson.
    pluck(stringFreq(6, i % 13), { gain: 0.5, tone: 0.7 });
  };

  return (
    <section aria-labelledby={`${chapter.id}-title`} className="relative">
      <div className="mb-1 flex items-end justify-between gap-3">
        <div>
          <p className="text-[14px] text-(--c-muted)">Chapter {chapter.n}</p>
          <h3 id={`${chapter.id}-title`} className="t-head text-[24px] sm:text-[28px]">
            {chapter.title}
          </h3>
        </div>
        {future && (
          <button type="button" onClick={() => onTestOut(chapter)} aria-haspopup="dialog" className="btn btn-quiet shrink-0 text-[14px]">
            Test out
          </button>
        )}
      </div>

      <div className="relative mx-auto w-full max-w-[420px]" style={{ height }}>
        <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${VB_W} ${height}`} preserveAspectRatio="none">
          {/* The path is a string: a wound steel line, lit up to where you are. */}
          <path d={smooth([{ x: VB_W / 2, y: 0 }, ...all])} fill="none" stroke="#2a272f" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={smooth([{ x: VB_W / 2, y: 0 }, ...all])} fill="none" stroke="#8e939b" strokeWidth="3" strokeDasharray="1.5 2.5" vectorEffect="non-scaling-stroke" opacity="0.7" />
          {reached > 0 && (
            <motion.path
              d={smooth([{ x: VB_W / 2, y: 0 }, ...all.slice(0, reached + 1)])}
              fill="none"
              stroke="var(--g-accent)"
              strokeWidth="4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: reduced ? 1 : 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </svg>

        <ol className="contents">
          {chapter.lessons.map((l, i) => (
            <LessonNode
              key={l.id}
              lesson={l}
              n={i + 1}
              x={pts[i].x}
              y={pts[i].y}
              open={openId === l.id}
              onToggle={() => {
                tap(i + chapter.n * 4);
                setOpenId(openId === l.id ? null : l.id);
              }}
            />
          ))}
          {/* Song keystone */}
          <li className={cn("absolute flex w-[220px] -translate-x-1/2 flex-col items-center", openId === chapter.id ? "z-30" : "z-10")} style={{ left: `${(key.x / VB_W) * 100}%`, top: key.y - 56 }}>
            <button
              type="button"
              onClick={() => {
                tap(chapter.n * 4 + 7);
                window.setTimeout(() => pluck(stringFreq(4, 2), { gain: 0.4, tone: 0.7 }), 90);
                setOpenId(openId === chapter.id ? null : chapter.id);
              }}
              aria-expanded={openId === chapter.id}
              aria-controls={`${chapter.id}-pop`}
              data-world={song.world}
              style={worldVars(song.world)}
              className="group relative size-28 rounded-full p-1 [background:conic-gradient(from_200deg,var(--w-accent),var(--w-accent-2),var(--w-accent))]"
            >
              <span className="relative block size-full overflow-hidden rounded-full bg-(--w-bg)">
                {cover ? (
                  <Art id={cover} sizes="112px" fallback={<WorldCanvas world={song.world} mode="mini" />} />
                ) : (
                  <WorldCanvas world={song.world} mode="mini" />
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/10">
                  <svg aria-hidden viewBox="0 0 24 24" className="size-9 text-(--w-ink) drop-shadow">
                    <path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                    <circle cx="6" cy="18" r="3" fill="currentColor" />
                    <circle cx="17" cy="16" r="3" fill="currentColor" />
                  </svg>
                </span>
              </span>
              <span className="sr-only">
                Chapter song: {song.title}, {song.by}
              </span>
            </button>
            <span className="t-world mt-2 text-center text-[22px] leading-none text-(--w-accent-text)" style={{ ...world.displayStyle, ...worldVars(song.world), lineHeight: 1 }} aria-hidden>
              {song.title}
            </span>
            <span className="mt-1 text-[13px] text-(--c-muted)" aria-hidden>
              Chapter song
            </span>
            <AnimatePresence>
              {openId === chapter.id && (
                <NodePop id={`${chapter.id}-pop`} below>
                  <p className="text-[13px] text-(--c-muted)">
                    {song.by} · {world.name}
                  </p>
                  <p className="t-head mt-0.5 text-[20px]">{song.title}</p>
                  <p className="mt-1 text-[14px] text-(--c-muted)">Play it at Slow tempo to finish the chapter.</p>
                  <Link href={`/design/library/${song.world}`} className="btn btn-quiet mt-3 w-full text-[14px]">
                    Open in {world.name}
                  </Link>
                </NodePop>
              )}
            </AnimatePresence>
          </li>
        </ol>
      </div>
    </section>
  );
}

function NodePop({ id, children, below = false }: { id: string; children: React.ReactNode; below?: boolean }) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      id={id}
      role="group"
      initial={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className={cn(
        "absolute left-1/2 z-20 w-[248px] -translate-x-1/2 rounded-2xl border border-(--c-rule-strong) bg-(--c-tolex-2) p-4 text-left shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)]",
        below ? "top-full mt-3" : "top-full mt-2",
      )}
    >
      {children}
    </motion.div>
  );
}

function LessonNode({
  lesson,
  n,
  x,
  y,
  open,
  onToggle,
}: {
  lesson: JourneyLesson;
  n: number;
  x: number;
  y: number;
  open: boolean;
  onToggle: () => void;
}) {
  const reduced = usePrefersReducedMotion();
  const current = lesson.state === "current";
  const done = lesson.state === "done";
  const size = current ? 76 : 60;
  return (
    <li className={cn("absolute flex -translate-x-1/2 flex-col items-center", open ? "z-30" : "z-10")} style={{ left: `${(x / VB_W) * 100}%`, top: y - size / 2 }}>
      {current && (
        <motion.span
          aria-hidden
          initial={{ opacity: 0, y: reduced ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-none absolute -top-9 rounded-full bg-(--c-text) px-3 py-1 text-[13px] font-semibold whitespace-nowrap text-(--c-ink)"
        >
          Today
        </motion.span>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`${lesson.id}-pop`}
        className={cn(
          "relative flex items-center justify-center rounded-full transition-transform active:scale-95",
          done && "bg-(--g-accent) text-[#140a00] shadow-[inset_0_-4px_0_rgba(0,0,0,0.25)]",
          current && "bg-(--c-text) text-(--c-ink) shadow-[inset_0_-5px_0_rgba(0,0,0,0.2),0_0_0_6px_color-mix(in_oklab,var(--g-accent)_35%,transparent)]",
          lesson.state === "open" && "border-2 border-(--c-rule-strong) bg-(--c-tolex) text-(--c-muted) hover:border-(--c-muted) hover:text-(--c-text)",
        )}
        style={{ width: size, height: size }}
      >
        {current && <span aria-hidden className="absolute inset-[-12px] rounded-full border-2 border-(--g-accent) opacity-50 motion-safe:animate-ping [animation-duration:2.6s]" />}
        {done ? (
          <CheckIcon aria-hidden className="size-6" strokeWidth={3} />
        ) : current ? (
          <PlayIcon aria-hidden className="ml-1 size-7 fill-current" />
        ) : (
          <span aria-hidden className="t-mono text-[18px] font-semibold">
            {n}
          </span>
        )}
        <span className="sr-only">
          Lesson {n}: {lesson.title}, {done ? "done" : current ? "today" : "not started"}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <NodePop id={`${lesson.id}-pop`}>
            <p className="text-[13px] text-(--c-muted)">
              Lesson {n} · <span className="t-mono">{lesson.minutes} min</span>
            </p>
            <p className="t-head mt-0.5 text-[19px] leading-tight">{lesson.title}</p>
            <Link href="/design/lesson" className={cn("btn mt-3 w-full text-[14px]", current ? "btn-primary" : "btn-quiet")}>
              {done ? <RotateCcwIcon aria-hidden className="size-4" /> : <PlayIcon aria-hidden className="size-4 fill-current" />}
              {done ? "Play again" : current ? "Start" : "Preview"}
            </Link>
          </NodePop>
        )}
      </AnimatePresence>
    </li>
  );
}

function SideQuests({ className }: { className?: string }) {
  return (
    <section id="side-quests" aria-labelledby="quests-title" className={cn("scroll-mt-20", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="quests-title" className="t-head text-[22px]">
          Side quests
        </h2>
        <p className="text-[13px] text-(--c-muted)">New set tomorrow</p>
      </div>
      <p className="mt-1 text-[14px] text-(--c-muted)">Short ones. Any of them keeps your streak.</p>
      <ul className="scrollbar-none -mx-4 mt-3 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {SIDE_QUESTS.map((q, i) => (
          <li key={q.title} className="w-[272px] shrink-0 snap-start lg:w-auto">
            <Link
              href="/design/lesson"
              onClick={() => pluck(stringFreq(3 + (i % 3), 2), { gain: 0.4, tone: 0.7 })}
              className="group flex min-h-[76px] items-center gap-3 rounded-2xl border border-(--c-rule) bg-(--c-tolex)/75 p-3 pr-4 hover:border-(--c-rule-strong)"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-(--c-rule-strong) text-(--g-accent) transition-colors group-hover:border-(--g-accent)">
                <PlayIcon aria-hidden className="ml-0.5 size-4 fill-current" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15px] leading-snug font-semibold">{q.title}</span>
                <span className="text-[13px] text-(--c-muted)">{q.skill}</span>
              </span>
              <span className="t-mono shrink-0 text-[14px] text-(--c-muted)">{q.minutes} min</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function JourneyScreen() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [testOut, setTestOut] = useState<Chapter | null>(null);
  const [lastTest, setLastTest] = useState<Chapter | null>(null);
  const currentChapterIdx = PHASES.flatMap((p) => p.chapters).findIndex((c) => c.id === CURRENT.chapter.id);

  // Close node popovers on Escape or a click elsewhere.
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest("li")) setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [openId]);

  const order = PHASES.flatMap((p) => p.chapters.map((c) => c.id));
  const shownTest = testOut ?? lastTest;

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-16 sm:px-6 lg:px-10 lg:pt-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="min-w-0">
          <header className="mb-6">
            <h1 className="t-display text-[48px] sm:text-[72px]">Journey</h1>
            <p className="mt-1 text-[16px] text-(--c-muted)">
              Phase {CURRENT.phase.n}, {CURRENT.phase.title.toLowerCase()} · <span className="t-mono text-(--c-text)">{CURRENT.phase.days}</span>
            </p>
          </header>

          <SideQuests className="mb-10 lg:hidden" />

          <div className="flex flex-col gap-14">
            {PHASES.map((phase) => (
              <section key={phase.id} aria-labelledby={`${phase.id}-title`} className="flex flex-col gap-10">
                <div className="flex items-center gap-4">
                  <h2 id={`${phase.id}-title`} className="t-display text-[30px] text-(--c-text) sm:text-[38px]">
                    <span className="text-(--c-muted)">Phase {phase.n} </span>
                    {phase.title}
                  </h2>
                  <span aria-hidden className="hairline flex-1" />
                </div>
                {phase.chapters.map((c) => {
                  const chapterIdx = order.indexOf(c.id);
                  return (
                    <Fragment key={c.id}>
                      <ChapterPath
                        chapter={c}
                        flip={chapterIdx % 2 === 1}
                        future={chapterIdx > currentChapterIdx}
                        openId={openId}
                        setOpenId={setOpenId}
                        onTestOut={(ch) => {
                          setTestOut(ch);
                          setLastTest(ch);
                        }}
                      />
                    </Fragment>
                  );
                })}
              </section>
            ))}
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-10 flex flex-col gap-6">
            <SideQuests />
          </div>
        </aside>
      </div>

      <Sheet
        open={!!testOut}
        onClose={() => setTestOut(null)}
        side="center"
        labelledBy="testout-title"
        title={
          <h2 id="testout-title" className="t-head text-[24px]">
            Test out of chapter {shownTest?.n}?
          </h2>
        }
      >
        {shownTest && (
          <div className="flex flex-col gap-4 pt-1">
            <p className="text-[16px] leading-relaxed text-(--c-muted)">
              Play <span className="font-semibold text-(--c-text)">{shownTest.song.title}</span> at Slow tempo. Pass, and{" "}
              {shownTest.title.toLowerCase()} opens with the lessons before it marked as reviewed.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link href="/design/lesson" onClick={() => chime()} className="btn btn-primary min-h-12 flex-1">
                Start the test
              </Link>
              <button type="button" onClick={() => setTestOut(null)} className="btn btn-quiet min-h-12 flex-1">
                Not now
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
