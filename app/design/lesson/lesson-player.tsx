"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  GaugeIcon,
  KeyboardIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RepeatIcon,
  SlidersHorizontalIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { Knob } from "../_components/knob";
import { LessonComplete } from "../_components/lesson-complete";
import { PickReveal } from "../_components/pick-reveal";
import { Sheet } from "../_components/sheet";
import { TabStaff, type TabHandle } from "../_components/tab-staff";
import { CURRENT } from "../_data/journey";
import { LESSON, SECTION_LABEL, exerciseFor, type Section } from "../_data/lesson";
import { audioNow, click, pluck, stringFreq, tick } from "../_lib/audio";
import { BeatClock } from "../_lib/clock";
import { usePrefersReducedMotion } from "../_lib/hooks";

type Event = { time: number; spb: number; kind: "count"; n: number } | { time: number; spb: number; kind: "beat"; pos: number };

const sections = LESSON.sections;
const nextLesson = CURRENT.chapter.lessons[CURRENT.index + 1];
/** Tab aspect (one 8-beat row) so the staff can be capped by viewport height. */
const TAB_RATIO = 1098 / 298;

function rigFor(section: Section) {
  const pickup = section.rigCallouts?.find((c) => c.control === "pickup-selector");
  const gain = section.rigCallouts?.find((c) => c.control === "amp-gain") ?? LESSON.rigNotes.find((c) => c.control === "amp-gain");
  const vol = LESSON.rigNotes.find((c) => c.control === "guitar-volume");
  return { pickup, gain, vol };
}

export function LessonPlayer() {
  const [step, setStep] = useState(2); // open on "New skill", the heart of the lesson
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(100);
  const [countIn, setCountIn] = useState(true);
  const [guide, setGuide] = useState(true);
  const [loop, setLoop] = useState({ a: 0, b: 8, on: false });
  const [activeBeat, setActiveBeat] = useState<number | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [beatsPerRow, setBeatsPerRow] = useState(8);
  const [answers, setAnswers] = useState<(boolean | null)[]>([null, null, null]);
  const params = useSearchParams();
  // Demo: ?end=1 opens the lesson end directly; ?earned=1 means this lesson earned a new pick.
  const [finished, setFinished] = useState(() => params.get("end") === "1");
  const earned = params.get("earned") === "1";
  const [log, setLog] = useState("");
  const [sub, setSub] = useState(0);
  const [question, setQuestion] = useState(0);
  const [rigOpen, setRigOpen] = useState(false);
  const [keysOpen, setKeysOpen] = useState(false);
  const reduced = usePrefersReducedMotion();
  const firstLesson = params.get("first") === "1";

  const section = sections[step];
  const exercise = exerciseFor(section);
  const target = section.tempoBpm ?? 60;
  const bpm = Math.round((target * speed) / 100);
  const totalBeats = exercise ? exercise.bars * 4 : 8;

  const tabRef = useRef<TabHandle>(null);
  const tabWrap = useRef<HTMLDivElement>(null);
  const clock = useRef<BeatClock | null>(null);
  const events = useRef<Event[]>([]);
  const live = useRef({ bpm, countIn, guide, loop, exercise, totalBeats });
  useEffect(() => {
    live.current = { bpm, countIn, guide, loop, exercise, totalBeats };
  });

  // Phone: one bar per line. Laptop: both bars on one line.
  useEffect(() => {
    const el = tabWrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBeatsPerRow(e.contentRect.width < 620 ? 4 : 8));
    ro.observe(el);
    return () => ro.disconnect();
  }, [exercise]);

  const stop = useCallback(() => {
    clock.current?.stop();
    setPlaying(false);
    setActiveBeat(null);
    setCount(null);
    tabRef.current?.setPlayhead(null);
  }, []);

  const start = useCallback(() => {
    if (!live.current.exercise) return;
    events.current = [];
    clock.current = new BeatClock(
      () => live.current.bpm,
      (b) => {
        const L = live.current;
        const ex = L.exercise!;
        const countBeats = L.countIn ? 4 * (ex.countInBars ?? 1) : 0;
        if (b.index < countBeats) {
          click(b.time, b.index % 4 === 0, 0.55);
          events.current.push({ time: b.time, spb: b.secondsPerBeat, kind: "count", n: (b.index % 4) + 1 });
        } else {
          const a = L.loop.on ? L.loop.a : 0;
          const len = L.loop.on ? L.loop.b - L.loop.a : L.totalBeats;
          const pos = a + ((b.index - countBeats) % Math.max(1, len));
          click(b.time, pos % 4 === 0, 0.45);
          if (L.guide) {
            ex.notes.filter((n) => n.beat === pos).forEach((n) => pluck(stringFreq(n.string, n.fret), { when: b.time, gain: 0.45, tone: 0.7 }));
          }
          events.current.push({ time: b.time, spb: b.secondsPerBeat, kind: "beat", pos });
        }
        if (events.current.length > 48) events.current.shift();
      },
    );
    if (clock.current.start()) setPlaying(true);
  }, []);

  const toggle = useCallback(() => (clock.current?.running ? stop() : start()), [start, stop]);

  // Visual sync: read the audio clock each frame, find the sounding beat.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let lastBeat: number | null = -1;
    let lastCount: number | null = -1;
    const loopFn = () => {
      const now = audioNow();
      let ev: Event | null = null;
      for (let i = events.current.length - 1; i >= 0; i--) {
        if (events.current[i].time <= now) {
          ev = events.current[i];
          break;
        }
      }
      if (ev?.kind === "count") {
        if (lastCount !== ev.n) setCount((lastCount = ev.n));
        tabRef.current?.setPlayhead(null);
      } else if (ev?.kind === "beat") {
        if (lastCount !== null) setCount((lastCount = null));
        const frac = Math.min(1, (now - ev.time) / ev.spb);
        tabRef.current?.setPlayhead(reduced ? ev.pos + 0.5 : ev.pos + frac);
        if (lastBeat !== ev.pos) setActiveBeat((lastBeat = ev.pos));
      }
      raf = requestAnimationFrame(loopFn);
    };
    raf = requestAnimationFrame(loopFn);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced]);

  useEffect(() => () => clock.current?.stop(), []);

  const goto = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(sections.length - 1, i));
      if (next === step) return;
      stop();
      setStep(next);
      setSub(0);
      setQuestion(0);
      setLoop({ a: 0, b: (exerciseFor(sections[next])?.bars ?? 2) * 4, on: false });
    },
    [step, stop],
  );

  const nudgeSpeed = useCallback((d: number) => setSpeed((s) => Math.max(50, Math.min(100, s + d))), []);

  // Laptop-on-a-stand shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable='true']")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (t.closest("dialog, [role='dialog']")) return;
      if (e.key === " ") {
        e.preventDefault();
        if (!e.repeat) toggle();
      } else if (e.key === "ArrowRight" && !t.closest("[role='slider'],[role='tab'],[role='radio']")) {
        e.preventDefault();
        goto(step + 1);
      } else if (e.key === "ArrowLeft" && !t.closest("[role='slider'],[role='tab'],[role='radio']")) {
        e.preventDefault();
        goto(step - 1);
      } else if (e.key === "[") {
        nudgeSpeed(-5);
      } else if (e.key === "]") {
        nudgeSpeed(5);
      }
    };
    // Stop Space from also "clicking" a focused button on keyup.
    const onKeyUp = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === " " && !t.closest("input, textarea, select")) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [toggle, goto, step, nudgeSpeed]);

  const setLoopRange = (a: number, b: number) => setLoop({ a, b, on: true });
  const rig = rigFor(section);
  const selfCheck = LESSON.check.selfCheckAlternative;
  const yesCount = answers.filter(Boolean).length;
  const checkPassed = answers.every((a) => a !== null) && yesCount >= 2 && answers[1] === true;

  const steps = section.steps;
  const progress = Math.min(1, (step + (sub + 1) / Math.max(1, steps.length)) / sections.length);
  const rigSummary = `Gain 2${rig.pickup ? ", bridge" : ""}`;
  const last = step === sections.length - 1;
  const allAnswered = answers.every((a) => a !== null);
  const ease = [0.22, 1, 0.36, 1] as const;

  useEffect(() => {
    if (!keysOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setKeysOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOpen]);

  const answer = (i: number, v: boolean) => {
    tick(0.15);
    setAnswers((a) => a.map((x, j) => (j === i ? v : x)));
    if (i < selfCheck.questions.length - 1) window.setTimeout(() => setQuestion(i + 1), reduced ? 0 : 220);
  };

  return (
    <>
      <div inert={finished || undefined} className="flex min-h-dvh flex-col [--tab-bg:#121015] lg:h-dvh lg:min-h-0 lg:overflow-hidden">
        {/* Top bar with the one thin progress bar */}
        <header className="relative z-30 shrink-0 border-b border-white/[0.06] bg-[rgba(9,8,11,0.82)] backdrop-blur-md">
          <div
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="absolute inset-x-0 top-0 h-[3px] bg-white/[0.07]"
          >
            <motion.div className="h-full origin-left bg-(--g-accent)" initial={false} animate={{ scaleX: progress }} transition={{ duration: reduced ? 0 : 0.45, ease }} />
          </div>
          <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-2 px-2 sm:px-4 lg:px-8">
            <Link href="/design/today" aria-label="Close lesson, back to Today" className="btn btn-icon shrink-0 text-(--c-muted) hover:text-(--c-text)">
              <XIcon aria-hidden className="size-5" />
            </Link>
            <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">{LESSON.title}</p>
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setKeysOpen((v) => !v)}
                aria-expanded={keysOpen}
                aria-controls="keys-pop"
                aria-label="Keyboard shortcuts"
                className="btn btn-icon text-(--c-muted) hover:text-(--c-text)"
              >
                <KeyboardIcon aria-hidden className="size-5" />
              </button>
              {keysOpen && (
                <div id="keys-pop" className="absolute top-full right-0 z-40 mt-2 w-[260px] rounded-2xl border border-(--c-rule-strong) bg-(--c-tolex-2) p-4 shadow-2xl">
                  <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2.5 text-[14px] text-(--c-muted)">
                    <dt>
                      <span className="kbd">Space</span>
                    </dt>
                    <dd>Play or stop</dd>
                    <dt className="flex gap-1">
                      <span className="kbd">←</span>
                      <span className="kbd">→</span>
                    </dt>
                    <dd>Previous or next step</dd>
                    <dt className="flex gap-1">
                      <span className="kbd">[</span>
                      <span className="kbd">]</span>
                    </dt>
                    <dd>Speed down or up 5%</dd>
                  </dl>
                </div>
              )}
            </div>
            <button type="button" onClick={() => setRigOpen(true)} aria-haspopup="dialog" className="btn btn-quiet shrink-0 px-3 text-[14px]">
              <SlidersHorizontalIcon aria-hidden className="size-4" />
              <span className="sr-only sm:not-sr-only">Rig:&nbsp;</span>
              <span className="t-mono text-[13px]">{rigSummary}</span>
            </button>
          </div>
        </header>

        <div className="mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 flex-col gap-2.5 px-4 pt-3 pb-2.5 sm:gap-3 sm:px-6 lg:gap-4 lg:px-10 lg:pt-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
              transition={{ duration: 0.22, ease }}
              className="shrink-0"
            >
              <p className="text-[14px] text-(--c-muted)">
                Step {step + 1} of {sections.length} · {SECTION_LABEL[section.type]}
              </p>
              <h1 className="t-display mt-0.5 text-[26px] sm:text-[40px] lg:text-[44px]">{section.title}</h1>
            </motion.div>
          </AnimatePresence>

          {/* The stage: tab + transport, the tuner, or the log */}
          {exercise ? (
            <section aria-labelledby="part-title" className="panel relative flex min-h-0 flex-1 flex-col justify-center gap-1 p-3 sm:p-4">
              <p id="part-title" className="px-1 text-[14px] text-(--c-muted)">
                <span className="font-semibold text-(--c-text)">{exercise.name}</span> · {exercise.bars} bars{exercise.loop ? ", repeat" : ""}
              </p>
              <div
                ref={tabWrap}
                className="relative mx-auto my-auto w-full py-1 lg:max-w-(--tabmax)"
                style={{ ["--tabmax" as string]: `min(100%, calc((100dvh - 500px) * ${TAB_RATIO.toFixed(3)}))` }}
              >
                <TabStaff exercise={exercise} beatsPerRow={beatsPerRow} activeBeat={activeBeat} loop={loop} onLoopSelect={setLoopRange} handleRef={tabRef} />
                <AnimatePresence>
                  {count !== null && (
                    <motion.div
                      key={count}
                      initial={{ opacity: 0, scale: reduced ? 1 : 1.3 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-[rgba(9,8,11,0.55)]"
                      aria-hidden
                    >
                      <span className="t-display text-[120px] text-(--g-accent) [text-shadow:0_0_40px_var(--g-accent)]">{count}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className="sr-only" aria-live="assertive">
                  {count !== null ? `Count in ${count}` : ""}
                </p>
              </div>

              {/* Transport */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-(--c-rule) pt-3 sm:gap-x-4">
                <button
                  type="button"
                  onClick={toggle}
                  aria-pressed={playing}
                  aria-keyshortcuts="Space"
                  className="btn btn-primary size-14 shrink-0 rounded-full p-0"
                  aria-label={playing ? "Stop" : "Play with click"}
                >
                  {playing ? <PauseIcon aria-hidden className="size-6 fill-current" /> : <PlayIcon aria-hidden className="ml-0.5 size-6 fill-current" />}
                </button>
                <div className="flex w-[4.5rem] flex-col">
                  <span className="t-mono text-[26px] leading-none font-semibold">{bpm}</span>
                  <span className="text-[12px] text-(--c-muted)">BPM of {target}</span>
                </div>
                <div className="flex min-w-[130px] flex-1 items-center gap-1">
                  <span className="hidden sm:contents">
                    <button type="button" onClick={() => nudgeSpeed(-5)} aria-label="Slower, 5 percent" aria-keyshortcuts="[" className="btn btn-icon shrink-0 text-(--c-muted) hover:text-(--c-text)">
                      <MinusIcon aria-hidden className="size-4" />
                    </button>
                  </span>
                  <label className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="sr-only">Speed trainer</span>
                    <input
                      type="range"
                      min={50}
                      max={100}
                      step={5}
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      aria-valuetext={`${speed} percent, ${bpm} BPM`}
                      className="dz-range"
                      style={{ ["--fill" as string]: `${((speed - 50) / 50) * 100}%` }}
                    />
                    <span className="t-mono w-[3.2ch] text-right text-[14px]">{speed}%</span>
                  </label>
                  <span className="hidden sm:contents">
                    <button type="button" onClick={() => nudgeSpeed(5)} aria-label="Faster, 5 percent" aria-keyshortcuts="]" className="btn btn-icon shrink-0 text-(--c-muted) hover:text-(--c-text)">
                      <PlusIcon aria-hidden className="size-4" />
                    </button>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" aria-pressed={countIn} onClick={() => setCountIn((v) => !v)} className="btn btn-quiet px-3 text-[13px]">
                    {countIn && <CheckIcon aria-hidden className="size-3.5" />}
                    Count-in
                  </button>
                  <button type="button" aria-pressed={guide} onClick={() => setGuide((v) => !v)} className="btn btn-quiet px-3 text-[13px]">
                    {guide && <CheckIcon aria-hidden className="size-3.5" />}
                    Guide
                  </button>
                  <button type="button" aria-pressed={loop.on} onClick={() => setLoop((l) => ({ ...l, on: !l.on }))} className="btn btn-quiet px-3 text-[13px]">
                    <RepeatIcon aria-hidden className="size-3.5" />
                    Loop
                  </button>
                </div>
              </div>
              {loop.on && (
                <div className="mt-1 flex flex-wrap items-center gap-x-4 text-[14px]" role="group" aria-label="Loop range">
                  {(["a", "b"] as const).map((k) => (
                    <div key={k} className="flex items-center">
                      <span className="t-mono w-5 font-bold text-(--g-accent)">{k.toUpperCase()}</span>
                      <button
                        type="button"
                        className="btn btn-icon text-(--c-muted) hover:text-(--c-text)"
                        aria-label={`Move ${k.toUpperCase()} one beat earlier`}
                        onClick={() => setLoop((l) => (k === "a" ? { ...l, a: Math.max(0, l.a - 1) } : { ...l, b: Math.max(l.a + 1, l.b - 1) }))}
                      >
                        <MinusIcon aria-hidden className="size-4" />
                      </button>
                      <span className="t-mono w-[7ch] text-center" aria-live="polite">
                        beat {k === "a" ? loop.a + 1 : loop.b}
                      </span>
                      <button
                        type="button"
                        className="btn btn-icon text-(--c-muted) hover:text-(--c-text)"
                        aria-label={`Move ${k.toUpperCase()} one beat later`}
                        onClick={() => setLoop((l) => (k === "a" ? { ...l, a: Math.min(l.b - 1, l.a + 1) } : { ...l, b: Math.min(totalBeats, l.b + 1) }))}
                      >
                        <PlusIcon aria-hidden className="size-4" />
                      </button>
                    </div>
                  ))}
                  <span className="hidden text-(--c-muted) sm:inline">Or drag across the tab.</span>
                </div>
              )}
            </section>
          ) : section.type === "warmup" ? (
            <section className="panel flex min-h-[260px] flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
              <GaugeIcon aria-hidden className="size-12 text-(--g-accent)" strokeWidth={1.5} />
              <p className="t-head max-w-[22ch] text-[26px] sm:text-[32px]">Tune all six strings first</p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/design/tuner" className="btn btn-primary min-h-12 px-6">
                  Open the tuner
                </Link>
                <button type="button" onClick={() => goto(step + 1)} className="btn btn-quiet min-h-12">
                  Already in tune
                </button>
              </div>
            </section>
          ) : section.type === "log" ? (
            <section className="panel flex min-h-[260px] flex-1 flex-col justify-center gap-3 p-5 sm:p-8">
              <label htmlFor="log" className="t-head text-[24px] sm:text-[30px]">
                One line about today
              </label>
              <textarea
                id="log"
                name="practice-log"
                autoComplete="off"
                value={log}
                onChange={(e) => setLog(e.target.value)}
                placeholder={section.logPrompt}
                rows={3}
                className="w-full max-w-[720px] rounded-xl border border-(--c-rule-strong) bg-(--c-ink)/70 p-3 text-[16px] placeholder:text-(--c-muted)"
              />
            </section>
          ) : null}

          {/* One instruction at a time, or the self-check one question at a time */}
          {section.type === "check" ? (
            <section aria-labelledby="selfcheck-title" className="min-h-[76px] shrink-0 rounded-2xl border border-(--c-rule) bg-(--c-tolex)/70 p-3 sm:px-4">
              {allAnswered ? (
                <div role="status" className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <p className="flex flex-1 items-start gap-2 text-[15px] sm:text-[16px]">
                    {checkPassed ? (
                      <CircleCheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-(--c-good)" />
                    ) : (
                      <TriangleAlertIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-(--c-bad)" />
                    )}
                    <span>
                      <span id="selfcheck-title" className="font-semibold">
                        {checkPassed ? "Passed, self-checked. " : "Not yet. "}
                      </span>
                      {checkPassed ? LESSON.check.onPass : "Drop to 50% and play it again. Landing on the click matters most."}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers([null, null, null]);
                      setQuestion(0);
                    }}
                    className="btn btn-quiet shrink-0 self-start text-[14px] sm:self-auto"
                  >
                    Check again
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <p id="selfcheck-title" className="flex-1 text-[16px] leading-snug sm:text-[18px]">
                    <span className="t-mono mr-2 text-[14px] text-(--g-accent)">
                      {question + 1}/{selfCheck.questions.length}
                    </span>
                    <span className="sr-only">Self-check question: </span>
                    {selfCheck.questions[question]}
                  </p>
                  <div role="radiogroup" aria-labelledby="selfcheck-title" className="flex shrink-0 gap-2">
                    {[true, false].map((v) => (
                      <button
                        key={String(v)}
                        type="button"
                        role="radio"
                        aria-checked={answers[question] === v}
                        onClick={() => answer(question, v)}
                        className="btn btn-quiet min-w-24 text-[15px]"
                      >
                        {answers[question] === v && <CheckIcon aria-hidden className="size-4" />}
                        {v ? "Yes" : "Not yet"}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ) : section.type !== "log" ? (
            <section aria-label="How to play this step" className="flex min-h-[76px] shrink-0 items-center gap-2 rounded-2xl border border-(--c-rule) bg-(--c-tolex)/70 py-2 pr-1 pl-3 sm:gap-3 sm:pl-4">
              <span className="t-mono shrink-0 text-[14px] text-(--g-accent)">
                {sub + 1}/{steps.length}
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={`${step}-${sub}`}
                  aria-live="polite"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="min-w-0 flex-1 text-[15px] leading-snug sm:text-[18px]"
                >
                  {steps[sub]}
                </motion.p>
              </AnimatePresence>
              <div className="flex shrink-0">
                <button type="button" onClick={() => setSub((v) => Math.max(0, v - 1))} disabled={sub === 0} aria-label="Previous tip" className="btn btn-icon text-(--c-muted) hover:text-(--c-text) disabled:opacity-30">
                  <ChevronLeftIcon aria-hidden className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSub((v) => Math.min(steps.length - 1, v + 1))}
                  disabled={sub === steps.length - 1}
                  aria-label="Next tip"
                  className="btn btn-icon text-(--c-text) disabled:opacity-30"
                >
                  <ChevronRightIcon aria-hidden className="size-5" />
                </button>
              </div>
            </section>
          ) : null}
        </div>

        <footer className="sticky bottom-0 z-20 shrink-0 border-t border-white/[0.06] bg-[rgba(9,8,11,0.9)] backdrop-blur-md">
          <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-3 lg:px-10">
            <button type="button" onClick={() => goto(step - 1)} disabled={step === 0} aria-keyshortcuts="ArrowLeft" className="btn btn-quiet disabled:opacity-40">
              <ChevronLeftIcon aria-hidden className="size-4" />
              Back
            </button>
            {last ? (
              <button type="button" onClick={() => setFinished(true)} className="btn btn-primary min-h-12 px-6">
                Finish lesson
              </button>
            ) : (
              <button type="button" onClick={() => goto(step + 1)} aria-keyshortcuts="ArrowRight" className="btn btn-primary min-h-12 px-6">
                Next: {SECTION_LABEL[sections[step + 1].type]}
                <ChevronRightIcon aria-hidden className="size-4" />
              </button>
            )}
          </div>
        </footer>

        <Sheet
          open={rigOpen}
          onClose={() => setRigOpen(false)}
          labelledBy="rig-sheet-title"
          title={
            <h2 id="rig-sheet-title" className="t-head text-[22px]">
              Your rig for this step
            </h2>
          }
        >
          <div className="grid grid-cols-3 gap-2 py-3">
            <Knob label="Gain" value={2} readOnly valueText="Low, 2" size={72} />
            <Knob label="Guitar vol" value={10} readOnly valueText="Full, 10" size={72} />
            <div className="flex flex-col items-center gap-1">
              <PickupMini position={rig.pickup ? "bridge" : "any"} />
              <span className="text-[12px] font-semibold">Pickup</span>
              <span className="t-mono text-[12px] text-(--c-muted)">{rig.pickup ? "Bridge" : "Any"}</span>
            </div>
          </div>
          <ul className="flex flex-col gap-3 border-t border-(--c-rule) pt-4 text-[15px] leading-snug">
            {rig.gain && (
              <li>
                <span className="font-semibold">Gain: {rig.gain.setting.toLowerCase()}.</span> <span className="text-(--c-muted)">{rig.gain.why}</span>
              </li>
            )}
            {rig.pickup && (
              <li>
                <span className="font-semibold">{rig.pickup.setting}.</span> <span className="text-(--c-muted)">{rig.pickup.why}</span>
              </li>
            )}
            {rig.vol && (
              <li>
                <span className="font-semibold">Guitar volume: {rig.vol.setting.toLowerCase()}.</span> <span className="text-(--c-muted)">{rig.vol.why}</span>
              </li>
            )}
          </ul>
          <div className="mt-5 border-t border-(--c-rule) pt-4">
            <h3 className="text-[15px] font-semibold">Normal on day {LESSON.day}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-(--c-muted)">{LESSON.whatsNormal.today}</p>
          </div>
          <Link href="/design/rig" className="btn btn-quiet mt-5">
            Match it on your rig
          </Link>
        </Sheet>
      </div>

      {/* Only a real unlock gets the reveal; every other lesson ends quietly. */}
      <PickReveal
        open={finished && earned}
        tier={1}
        name="First frets"
        minutes={LESSON.playingMinutes}
        firstLesson={firstLesson}
        onClose={() => setFinished(false)}
      />
      <LessonComplete
        open={finished && !earned}
        lessonLabel={`Lesson ${CURRENT.index + 1}`}
        minutes={LESSON.playingMinutes}
        xp={LESSON.playingMinutes * 10}
        next={nextLesson ? `Lesson ${CURRENT.index + 2}, ${nextLesson.title}` : `Song day, ${CURRENT.chapter.song.title}`}
        nextPick={{ tier: 1, name: "First song", how: `play ${CURRENT.chapter.song.title} at Slow tempo` }}
        firstLesson={firstLesson}
        onClose={() => setFinished(false)}
      />
    </>
  );
}

/** Small 5-way blade switch showing the suggested position. */
function PickupMini({ position }: { position: "bridge" | "any" }) {
  return (
    <svg viewBox="0 0 72 72" className="size-[72px]" role="img" aria-label={position === "bridge" ? "Pickup selector on bridge" : "Any pickup position"}>
      <rect x="30" y="6" width="12" height="60" rx="6" fill="#0b0b0d" stroke="#3a3640" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx="36" cy={14 + i * 11} r="1.6" fill="#55505c" />
      ))}
      {position === "bridge" ? (
        <g>
          <line x1="36" y1="36" x2="36" y2="58" stroke="#c9ced6" strokeWidth="3" />
          <rect x="26" y="52" width="20" height="12" rx="6" fill="var(--g-accent)" />
        </g>
      ) : (
        <rect x="26" y="30" width="20" height="12" rx="6" fill="#c9ced6" opacity="0.6" />
      )}
      <text x="56" y="60" fontSize="9" fill="var(--c-muted)">B</text>
      <text x="56" y="18" fontSize="9" fill="var(--c-muted)">N</text>
    </svg>
  );
}
