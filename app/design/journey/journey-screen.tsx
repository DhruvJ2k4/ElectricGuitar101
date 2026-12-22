"use client";

import { useBase } from "../_lib/base";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, Music2Icon, PlayIcon } from "lucide-react";
import { Art } from "../_components/art/art";
import { Sheet } from "../_components/sheet";
import {
  CHAPTERS,
  SAMPLE_PROGRESS,
  SIDE_QUESTS,
  chapterState,
  lessonState,
  phaseOf,
  ROUTES,
  stopOf,
  type Chapter,
  type Progress,
  type Route,
} from "../_data/journey";
import { uiTick } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { CHAPTERS as BUILT, songDayTune } from "@/lib/curriculum";
import { cn } from "@/lib/utils";
import { CityScene } from "./city-scene";
import { tallLayout, wideLayout, type Band, type RouteLayout, type Stop } from "./route-layout";

const EASE = [0.22, 1, 0.36, 1] as const;
const WIDE = wideLayout();
const TALL = tallLayout();

/** How far along the road into the current city you are: lessons done out of lessons + song day. */
function segTarget(i: number, p: Progress) {
  const c = CHAPTERS[i];
  if (c.n < p.chapter) return 1;
  if (c.n > p.chapter) return 0;
  return p.lesson / (c.lessons.length + 1);
}

function BandBack({ band }: { band: Band }) {
  const { phase } = band;
  const right = band.labelSide === "right";
  // The venue grows: each phase's light is wider and its name bigger than the last.
  const spread = 34 + phase.n * 11;
  const size = [0, 26, 30, 34, 40, 34][phase.n];
  return (
    <div
      className="absolute inset-x-0 border-t border-(--c-rule)"
      style={{
        top: band.y,
        height: band.h,
        background: phase.later
          ? "linear-gradient(180deg, rgba(255,155,61,0.03), transparent 70%)"
          : `radial-gradient(${spread}% 90% at ${right ? "100%" : "0%"} 0%, rgba(255,155,61,${0.035 + phase.n * 0.012}), transparent 72%)`,
      }}
    >
      <h2 className={cn("absolute top-3 flex items-baseline gap-2", right ? "right-1 flex-row-reverse text-right" : "left-1")}>
        <span className={cn("t-display leading-none", phase.later ? "text-(--c-muted)" : "text-(--c-text)")} style={{ fontSize: size }}>
          {phase.title}
        </span>
        <span className="text-[13px] text-(--c-muted)">{phase.later ? "Later" : `Phase ${phase.n}`}</span>
      </h2>
    </div>
  );
}

function CityStop({ stop, layout, progress, route, onOpen }: { stop: Stop; layout: RouteLayout; progress: Progress; route: Route; onOpen: (c: Chapter) => void }) {
  const base = useBase();
  const reduced = usePrefersReducedMotion();
  const c = stop.chapter;
  const state = chapterState(c, progress);
  const here = stopOf(c, route);
  /** The real app only has the first chapters; the stop after them is a plan, not a place to be. */
  const built = !!base || builtTune(c.n) !== null;
  return (
    <li className="absolute w-[136px] -translate-x-1/2 -translate-y-8 @min-[600px]:-translate-y-9" style={{ left: `${(stop.x / layout.w) * 100}%`, top: stop.y }}>
      <button
        type="button"
        onClick={() => onOpen(c)}
        aria-haspopup="dialog"
        className="group flex w-full flex-col items-center gap-2 rounded-2xl pb-1 text-center"
      >
        <span className="relative block size-16 @min-[600px]:size-[72px]">
          {state === "current" && !reduced && (
            <motion.span
              aria-hidden
              className="absolute -inset-2 rounded-full border-2 border-(--g-accent)"
              animate={{ scale: [1, 1.18], opacity: [0.55, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          {state === "current" && reduced && <span aria-hidden className="absolute -inset-2 rounded-full border-2 border-(--g-accent)/50" />}
          <span
            className={cn(
              "relative block size-full overflow-hidden rounded-full border-2 transition-transform group-active:scale-95",
              state === "done" && "border-(--g-accent)",
              state === "current" && "border-(--c-text)",
              state === "ahead" && "border-(--c-rule-strong) [filter:saturate(0.6)_brightness(0.85)] group-hover:[filter:none]",
            )}
          >
            <AnimatePresence initial={false}>
              <motion.span
                key={here.city.slug}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.35 }}
              >
                <Art id={`cities/${here.city.slug}`} sizes="72px" fallback={<CityScene city={here.city} />} />
              </motion.span>
            </AnimatePresence>
          </span>
          {state === "done" && (
            <span aria-hidden className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-(--c-ink) bg-(--g-accent) text-[#140a00]">
              <CheckIcon className="size-3.5" strokeWidth={3.5} />
            </span>
          )}
          {state === "current" && (
            <span aria-hidden className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-full bg-(--c-text) px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap text-(--c-ink)">
              {built ? "You're here" : "Not built yet"}
            </span>
          )}
        </span>
        <span className="flex flex-col items-center">
          <span className="t-head text-[16px] leading-tight">{here.city.name}</span>
          <span className="line-clamp-2 text-[13px] leading-snug text-(--c-muted) group-hover:text-(--c-text)">{here.song.title}</span>
          {base && here.shared && <span className="mt-0.5 text-[12px] text-(--c-muted)">shared stop</span>}
        </span>
        <span className="sr-only">
          , chapter {c.n}, {c.title}. {!built ? "Planned, not built yet." : state === "done" ? "Cleared." : state === "current" ? `You're here, lesson ${Math.min(progress.lesson + 1, c.lessons.length)} of ${c.lessons.length}.` : "Ahead."}
        </span>
      </button>
    </li>
  );
}

function RouteMap({ layout, progress, from, route, onOpen }: { layout: RouteLayout; progress: Progress; from: number; route: Route; onOpen: (c: Chapter) => void }) {
  const reduced = usePrefersReducedMotion();
  const gid = useId().replace(/:/g, "");
  const arena = layout.bands[layout.bands.length - 1];
  const vb = `0 0 ${layout.w} ${layout.h}`;
  const wide = layout.w > 500;
  return (
    <div className="relative" style={{ height: layout.h }}>
      {layout.bands.map((b) => (
        <BandBack key={b.phase.id} band={b} />
      ))}
      {/* Arena teaser: far-off stage light at the end of the road. */}
      <div
        aria-hidden
        className="absolute"
        style={{
          left: wide ? "40%" : "20%",
          right: wide ? "30%" : "20%",
          top: arena.y + 20,
          height: arena.h - 20,
          background: "radial-gradient(50% 60% at 50% 70%, rgba(255,155,61,0.12), transparent 70%)",
        }}
      />

      <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox={vb} preserveAspectRatio="none">
        <defs>
          <linearGradient
            id={`${gid}-fade`}
            gradientUnits="userSpaceOnUse"
            {...(wide ? { x1: 200, y1: 0, x2: 520, y2: 0 } : { x1: 0, y1: arena.y - 40, x2: 0, y2: arena.y + arena.h - 10 })}
          >
            <stop offset="0" stopColor="#4a4550" />
            <stop offset="1" stopColor="#4a4550" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={layout.segs.join(" ")} fill="none" stroke="#4a4550" strokeWidth="2.5" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={layout.tail} fill="none" stroke={`url(#${gid}-fade)`} strokeWidth="2.5" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* The road you've travelled glows in your guitar's colour. */}
      <svg
        aria-hidden
        className="absolute inset-0 h-full w-full overflow-visible"
        viewBox={vb}
        preserveAspectRatio="none"
        style={{ filter: "drop-shadow(0 0 6px color-mix(in oklab, var(--g-accent) 75%, transparent))" }}
      >
        {layout.segs.map((d, i) => {
          const t = segTarget(i, progress);
          return (
            <motion.path
              key={i}
              d={d}
              fill="none"
              stroke="var(--g-accent)"
              strokeWidth="4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: reduced ? t : 0, opacity: t > 0 ? 1 : 0 }}
              animate={{ pathLength: t, opacity: t > 0 ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : { pathLength: { duration: 0.55, ease: EASE, delay: Math.max(0, i - from) * 0.16 }, opacity: { duration: 0.1, delay: Math.max(0, i - from) * 0.16 } }}
            />
          );
        })}
      </svg>

      <span
        aria-hidden
        className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-(--g-accent) bg-(--c-ink)"
        style={{ left: `${(layout.origin.x / layout.w) * 100}%`, top: layout.origin.y }}
      />

      <ol aria-label="Tour route, chapter by chapter" className="contents">
        {layout.stops.map((s) => (
          <CityStop key={s.chapter.id} stop={s} layout={layout} progress={progress} route={route} onOpen={onOpen} />
        ))}
      </ol>
    </div>
  );
}

function LessonDots({ chapter, progress }: { chapter: Chapter; progress: Progress }) {
  const state = chapterState(chapter, progress);
  const songDone = state === "done";
  const songNow = state === "current" && progress.lesson >= chapter.lessons.length;
  return (
    <ol aria-label="Lessons in this chapter" className="flex items-center gap-2">
      {chapter.lessons.map((l, i) => {
        const s = lessonState(chapter, i, progress);
        return (
          <li key={l.id} className="flex size-5 items-center justify-center">
            <span
              aria-hidden
              className={cn(
                "block rounded-full",
                s === "done" && "size-3 bg-(--g-accent)",
                s === "current" && "size-4 border-[3px] border-(--c-text) bg-(--c-ink) ring-2 ring-(--g-accent)/45",
                s === "open" && "size-3 border-2 border-(--c-rule-strong)",
              )}
            />
            <span className="sr-only">
              Lesson {i + 1}: {l.title}, {s === "done" ? "done" : s === "current" ? "you're on this one" : "not started"}
            </span>
          </li>
        );
      })}
      <li className="ml-1 flex items-center">
        <span
          aria-hidden
          className={cn(
            "flex size-7 items-center justify-center rounded-lg border-2",
            songDone ? "border-(--g-accent) bg-(--g-accent) text-[#140a00]" : songNow ? "border-(--c-text) text-(--c-text)" : "border-(--c-rule-strong) text-(--c-muted)",
          )}
        >
          <Music2Icon className="size-3.5" strokeWidth={2.5} />
        </span>
        <span className="sr-only">Song day, {songDone ? "cleared" : songNow ? "today" : "not started"}</span>
      </li>
    </ol>
  );
}

/** The tune this chapter's song day plays in the app today, or null if the chapter isn't built. */
function builtTune(n: number): string | null {
  const c = BUILT.find((x) => x.number === n);
  return c ? songDayTune(c) : null;
}

function CitySheet({ chapter, progress, route, onClose }: { chapter: Chapter | null; progress: Progress; route: Route; onClose: () => void }) {
  const base = useBase();
  const [shown, setShown] = useState<Chapter | null>(chapter);
  if (chapter && chapter !== shown) setShown(chapter);
  const c = chapter ?? shown;
  const state = c ? chapterState(c, progress) : "ahead";
  const prev = c && c.n > 1 ? CHAPTERS[c.n - 2] : null;
  const onLesson = c && state === "current" ? c.lessons[progress.lesson] : null;
  const here = c ? stopOf(c, route) : null;
  const prevSong = prev ? stopOf(prev, route).song : null;
  const tune = c ? builtTune(c.n) : null;
  return (
    <Sheet
      open={!!chapter}
      onClose={onClose}
      labelledBy="city-title"
      title={
        c && (
          <div>
            <p className="text-[14px] text-(--c-muted)">
              Chapter {c.n} · {here!.city.name}
            </p>
            <h2 id="city-title" className="t-head text-[26px] leading-tight">
              {c.title}
            </h2>
          </div>
        )
      }
    >
      {c && here && (
        <div className="flex flex-col gap-5 pt-2">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-(--c-rule)">
            <Art id={`cities/${here.city.slug}`} sizes="(min-width: 1024px) 400px, 100vw" alt={`${here.city.name}: ${here.city.vibe}`} fallback={<CityScene city={here.city} />} />
          </div>

          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full border border-(--c-rule-strong) text-(--g-accent)">
              <Music2Icon aria-hidden className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[17px] leading-snug font-semibold">{here.song.title}</p>
              <p className="text-[14px] text-(--c-muted)">
                {here.song.by} · Gain <span className="t-mono text-(--c-text)">{here.song.gain}</span>
                {here.song.arranged && " · arranged for guitar"}
              </p>
              <p className="mt-1 text-[14px] text-(--c-muted)">{here.city.vibe}</p>
              {base && here.shared && <p className="mt-1.5 text-[13px] leading-snug text-(--c-muted)">No Hindi pick fits this chapter&apos;s chords yet, so the Hindi route shares this Western stop.</p>}
              {!base && (
                <p className="mt-1.5 text-[14px] leading-snug">
                  {tune ? `This is the chapter's theme song. For now, song day plays ${tune}.` : "Planned, not built yet."}
                </p>
              )}
              {base && here.song.licence === "unlicensed-dev-only" && (
                <p className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-snug text-(--c-muted)">
                  <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full border border-(--c-muted)" />
                  Not licensed yet, dev builds only. Fallback: {c.fallback}
                </p>
              )}
            </div>
          </div>

          {(base || tune) && <div className="flex flex-col gap-2">
            <LessonDots chapter={c} progress={progress} />
            <p className="text-[15px] text-(--c-muted)">
              {state === "done" && (base ? "Cleared. The song's Steady and Stage tiers stay open." : "Done.")}
              {state === "current" &&
                (onLesson ? (
                  <>
                    Lesson {progress.lesson + 1} of {c.lessons.length}: <span className="text-(--c-text)">{onLesson.title}</span> ·{" "}
                    <span className="t-mono">{onLesson.minutes} min</span>
                  </>
                ) : (
                  base ? "Song day: play it at Slow tempo to reach the next city." : `Song day: play ${tune} with the band.`
                ))}
              {state === "ahead" && `${c.lessons.length} lessons, then ${base ? "the song" : "song day"}.`}
            </p>
          </div>}

          <div className="flex flex-col gap-2">
            {!base ? (
              state === "current" && tune && (
                <Link href="/lesson" className="btn btn-primary min-h-12 text-[16px]">
                  <PlayIcon aria-hidden className="size-4 fill-current" />
                  {onLesson ? "Continue" : "Start song day"}
                </Link>
              )
            ) : state === "ahead" ? (
              <>
                <Link href={`${base}/lesson`} className="btn btn-primary min-h-12 text-[16px]">
                  Test out
                </Link>
                <p className="text-[14px] leading-snug text-(--c-muted)">
                  About 4 minutes: {prevSong ? <span className="text-(--c-text)">{prevSong.title}</span> : "the last song"} at Slow tempo, plus two quick checks.
                </p>
                <Link href={`${base}/lesson`} className="btn btn-quiet min-h-11 text-[15px]">
                  Start from lesson 1
                </Link>
              </>
            ) : (
              <Link href={`${base}/lesson`} className="btn btn-primary min-h-12 text-[16px]">
                <PlayIcon aria-hidden className="size-4 fill-current" />
                {state === "done" ? "Play the song again" : onLesson ? "Continue" : "Play the song"}
              </Link>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function SideQuests({ className }: { className?: string }) {
  const base = useBase();
  return (
    <section id="side-quests" aria-labelledby="quests-title" className={cn("scroll-mt-20", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="quests-title" className="t-head text-[22px]">
          Side quests
        </h2>
        <p className="text-[13px] text-(--c-muted)">New set tomorrow</p>
      </div>
      <p className="mt-1 text-[14px] text-(--c-muted)">Any one keeps your streak.</p>
      <ul className="scrollbar-none -mx-4 mt-3 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 xl:mx-0 xl:flex-col xl:overflow-visible xl:px-0">
        {SIDE_QUESTS.map((q) => (
          <li key={q.title} className="w-[272px] shrink-0 snap-start xl:w-auto">
            <Link
              href={`${base}/lesson`}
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

/**
 * Western or Hindi tour. The chapters and lessons are the same; only the song,
 * the city and its scene change. Ch 6–7 have no Hindi pick yet and share the stop.
 */
function RouteToggle({ route, onChange }: { route: Route; onChange: (r: Route) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (r: Route, focus = false) => {
    if (r !== route) uiTick();
    onChange(r);
    if (focus) refs.current[ROUTES.findIndex((x) => x.id === r)]?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Tour route" className="flex rounded-full border border-(--c-rule-strong) bg-(--c-tolex)/70 p-1">
      {ROUTES.map((r, i) => {
        const on = r.id === route;
        return (
          <button
            key={r.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => pick(r.id)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              pick(ROUTES[(i + d + ROUTES.length) % ROUTES.length].id, true);
            }}
            className={cn(
              "flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold transition-colors",
              on ? "bg-(--c-text) text-(--c-ink)" : "text-(--c-muted) hover:text-(--c-text)",
            )}
          >
            {on && <CheckIcon aria-hidden className="size-4" strokeWidth={3} />}
            {r.name} route
          </button>
        );
      })}
    </div>
  );
}

function initialProgress(param: string | null): Progress {
  const n = Number(param);
  if (Number.isInteger(n) && n >= 1 && n <= CHAPTERS.length) return { chapter: n, lesson: 2 };
  return SAMPLE_PROGRESS;
}

export function JourneyScreen({
  progress: realProgress,
  route: realRoute,
  onRouteChange,
}: { progress?: Progress; route?: Route; onRouteChange?: (r: Route) => void } = {}) {
  const base = useBase();
  const params = useSearchParams();
  const [demoProgress, setProgress] = useState<Progress>(() => initialProgress(params.get("ch")));
  const progress = realProgress ?? demoProgress;
  const [from, setFrom] = useState(0);
  const [open, setOpen] = useState<Chapter | null>(() => {
    const c = Number(params.get("open"));
    return Number.isInteger(c) && c >= 1 && c <= CHAPTERS.length ? CHAPTERS[c - 1] : null;
  });
  const [demoRoute, setDemoRoute] = useState<Route>(() => (params.get("route") === "hindi" ? "hindi" : "western"));
  const route = realRoute ?? demoRoute;
  const setRoute = (r: Route) => (onRouteChange ? onRouteChange(r) : setDemoRoute(r));
  const current = CHAPTERS[progress.chapter - 1];
  const phase = phaseOf(current);
  const onSongDay = progress.lesson >= current.lessons.length;

  return (
    <div className="w-full px-4 pt-5 pb-16 sm:px-6 lg:px-8 lg:pt-8">
      <div className={cn("grid gap-8", base && "xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10")}>
        <div className="min-w-0">
          <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div>
              <h1 className="t-display text-[48px] sm:text-[64px]">Journey</h1>
              <p className="mt-1 text-[16px] text-(--c-muted)">
                {phase.title} · on the road to <span className="font-semibold text-(--c-text)">{stopOf(current, route).city.name}</span>
              </p>
              {!base && (
                <p className="mt-1 max-w-[52ch] text-[14px] text-(--c-muted)">
                  Chapters 1 to {BUILT.length} are ready to play. The rest of the map is the plan, not built yet.
                </p>
              )}
            </div>
            <RouteToggle route={route} onChange={setRoute} />
            {base || builtTune(current.n) ? (
              <Link href={`${base}/lesson`} className="btn btn-primary min-h-12 px-6 text-[16px]">
                <PlayIcon aria-hidden className="size-4 fill-current" />
                {onSongDay ? (base ? "Play the song" : "Start song day") : `Continue lesson ${progress.lesson + 1}`}
              </Link>
            ) : (
              <Link href="/library" className="btn btn-primary min-h-12 px-6 text-[16px]">
                Play a free song
              </Link>
            )}
          </header>

          {base && <SideQuests className="mb-8 xl:hidden" />}

          <div className="@container">
            <div className="@min-[600px]:hidden">
              <RouteMap layout={TALL} progress={progress} from={from} route={route} onOpen={setOpen} />
            </div>
            <div className="hidden @min-[600px]:block">
              <RouteMap layout={WIDE} progress={progress} from={from} route={route} onOpen={setOpen} />
            </div>
          </div>

          {!realProgress && <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-(--c-rule) pt-4 text-[14px] text-(--c-muted)">
            <label htmlFor="route-demo">Concept preview: put the learner in</label>
            <select
              id="route-demo"
              value={progress.chapter}
              onChange={(e) => {
                const n = Number(e.target.value);
                setFrom(Math.min(n, progress.chapter) - 1);
                setProgress({ chapter: n, lesson: 2 });
              }}
              className="min-h-11 rounded-full border border-(--c-rule-strong) bg-(--c-tolex) px-4 text-[14px] text-(--c-text)"
            >
              {CHAPTERS.map((c) => (
                <option key={c.id} value={c.n}>
                  Chapter {c.n}, {stopOf(c, route).city.name}
                </option>
              ))}
            </select>
          </div>}
        </div>

        {base && <aside className="hidden xl:block">
          <div className="sticky top-8 flex flex-col gap-6">
            <SideQuests />
          </div>
        </aside>}
      </div>

      <CitySheet chapter={open} progress={progress} route={route} onClose={() => setOpen(null)} />
    </div>
  );
}
