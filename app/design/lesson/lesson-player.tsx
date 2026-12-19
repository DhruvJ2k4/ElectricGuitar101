"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  GaugeIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RepeatIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { Knob } from "../_components/knob";
import { TabStaff, type TabHandle } from "../_components/tab-staff";
import { LESSON, SECTION_LABEL, exerciseFor, type Section } from "../_data/lesson";
import { audioNow, chime, click, pluck, stringFreq } from "../_lib/audio";
import { BeatClock } from "../_lib/clock";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { cn } from "@/lib/utils";

type Event = { time: number; spb: number; kind: "count"; n: number } | { time: number; spb: number; kind: "beat"; pos: number };

const sections = LESSON.sections;

function rigFor(section: Section) {
  const pickup = section.rigCallouts?.find((c) => c.control === "pickup-selector");
  const gain = section.rigCallouts?.find((c) => c.control === "amp-gain") ?? LESSON.rigNotes.find((c) => c.control === "amp-gain");
  const vol = LESSON.rigNotes.find((c) => c.control === "guitar-volume");
  return { pickup, gain, vol };
}

export function LessonPlayer() {
  const [step, setStep] = useState(2); // open on "New skill", the heart of the lesson
  const [done, setDone] = useState<Set<number>>(() => new Set([0, 1]));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(100);
  const [countIn, setCountIn] = useState(true);
  const [guide, setGuide] = useState(true);
  const [loop, setLoop] = useState({ a: 0, b: 8, on: false });
  const [activeBeat, setActiveBeat] = useState<number | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [beatsPerRow, setBeatsPerRow] = useState(8);
  const [answers, setAnswers] = useState<(boolean | null)[]>([null, null, null]);
  const [finished, setFinished] = useState(false);
  const [log, setLog] = useState("");
  const reduced = usePrefersReducedMotion();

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
      if (next > step) setDone((d) => new Set(d).add(step));
      setStep(next);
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

  return (
    <div className="flex flex-1 flex-col [--tab-bg:#121015]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[rgba(9,8,11,0.82)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1480px] items-center gap-3 px-2 sm:px-4">
          <Link href="/design/today" aria-label="Close lesson, back to Today" className="btn btn-icon text-(--c-muted) hover:text-(--c-text)">
            <XIcon aria-hidden className="size-5" />
          </Link>
          <p className="min-w-0 flex-1 truncate text-[15px]">
            <span className="t-mono text-(--c-muted)">L1-01 </span>
            <span className="font-semibold">{LESSON.title}</span>
          </p>
          <span className="hidden text-[13px] text-(--c-muted) sm:inline">Concept preview</span>
        </div>
        {/* Step rail */}
        <nav aria-label="Lesson steps" className="mx-auto max-w-[1480px] px-2 pb-2 sm:px-4">
          <ol className="scrollbar-none flex gap-1 overflow-x-auto">
            {sections.map((s, i) => {
              const isDone = done.has(i) && i !== step;
              const isNow = i === step;
              return (
                <li key={s.type} className="min-w-[96px] flex-1" style={{ flexGrow: Math.max(1, s.minutes) }}>
                  <button
                    type="button"
                    onClick={() => goto(i)}
                    aria-current={isNow ? "step" : undefined}
                    className="group flex min-h-11 w-full flex-col justify-end gap-1.5 rounded-md px-1 text-left"
                  >
                    <span className="flex items-center gap-1.5 text-[13px] whitespace-nowrap">
                      {isDone && <CheckIcon aria-hidden className="size-3.5 text-(--g-accent)" strokeWidth={3} />}
                      <span className={cn(isNow ? "font-semibold text-(--c-text)" : "text-(--c-muted) group-hover:text-(--c-text)")}>
                        {SECTION_LABEL[s.type]}
                      </span>
                      <span className="t-mono text-[11px] text-(--c-muted)">{s.minutes}m</span>
                      {isDone && <span className="sr-only">, done</span>}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "h-1 rounded-full",
                        isNow ? "bg-(--g-accent)" : isDone ? "bg-(--g-accent)/55" : "bg-(--c-rule-strong)",
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <div className="mx-auto grid w-full max-w-[1480px] flex-1 gap-5 px-4 pt-5 pb-28 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 lg:pb-10">
        {/* Main: the part */}
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-[15px] text-(--c-muted)">
                Step {step + 1} of {sections.length}, {SECTION_LABEL[section.type].toLowerCase()}, {section.minutes} min
              </p>
              <h1 className="t-display mt-1 text-[38px] sm:text-[48px] lg:text-[52px]">{section.title}</h1>
            </motion.div>
          </AnimatePresence>

          {exercise ? (
            <section aria-labelledby="part-title" className="panel relative mt-5 overflow-hidden p-3 sm:p-5">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 px-1">
                <h2 id="part-title" className="t-head text-[20px]">
                  {exercise.name}
                </h2>
                <p className="text-[13px] text-(--c-muted)">
                  {exercise.timeSignature}, {exercise.bars} bars{exercise.loop ? ", repeat" : ""}. Drag across the tab to loop a part.
                </p>
              </div>
              <div ref={tabWrap} className="relative">
                <TabStaff
                  exercise={exercise}
                  beatsPerRow={beatsPerRow}
                  activeBeat={activeBeat}
                  loop={loop}
                  onLoopSelect={setLoopRange}
                  handleRef={tabRef}
                />
                <AnimatePresence>
                  {count !== null && (
                    <motion.div
                      key={count}
                      initial={{ opacity: 0, scale: reduced ? 1 : 1.3 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[rgba(9,8,11,0.55)]"
                      aria-hidden
                    >
                      <span className="t-display text-[140px] text-(--g-accent) [text-shadow:0_0_40px_var(--g-accent)]">{count}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className="sr-only" aria-live="assertive">
                  {count !== null ? `Count in ${count}` : ""}
                </p>
              </div>

              {/* Transport */}
              <div className="mt-4 flex flex-col gap-4 border-t border-(--c-rule) pt-4 lg:flex-row lg:items-center lg:gap-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggle}
                    aria-pressed={playing}
                    aria-keyshortcuts="Space"
                    className="btn btn-primary size-16 shrink-0 rounded-full p-0"
                    aria-label={playing ? "Stop" : "Play with click"}
                  >
                    {playing ? <PauseIcon aria-hidden className="size-7 fill-current" /> : <PlayIcon aria-hidden className="ml-1 size-7 fill-current" />}
                  </button>
                  <div className="flex flex-col">
                    <span className="t-mono text-[30px] leading-none font-semibold">
                      {bpm}
                      <span className="ml-1 text-[14px] font-normal text-(--c-muted)">BPM</span>
                    </span>
                    <span className="text-[13px] text-(--c-muted)">target {target}</span>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <button type="button" onClick={() => nudgeSpeed(-5)} aria-label="Slower, 5 percent" aria-keyshortcuts="[" className="btn btn-icon shrink-0 text-(--c-muted) hover:text-(--c-text)">
                    <MinusIcon aria-hidden className="size-4" />
                  </button>
                  <label className="flex min-w-0 flex-1 flex-col">
                    <span className="flex justify-between text-[13px] text-(--c-muted)">
                      <span>Speed trainer</span>
                      <span className="t-mono text-(--c-text)">{speed}%</span>
                    </span>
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
                  </label>
                  <button type="button" onClick={() => nudgeSpeed(5)} aria-label="Faster, 5 percent" aria-keyshortcuts="]" className="btn btn-icon shrink-0 text-(--c-muted) hover:text-(--c-text)">
                    <PlusIcon aria-hidden className="size-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" aria-pressed={countIn} onClick={() => setCountIn((v) => !v)} className="btn btn-quiet text-[14px]">
                    {countIn && <CheckIcon aria-hidden className="size-4" />}
                    Count-in
                  </button>
                  <button type="button" aria-pressed={guide} onClick={() => setGuide((v) => !v)} className="btn btn-quiet text-[14px]">
                    {guide && <CheckIcon aria-hidden className="size-4" />}
                    Guide notes
                  </button>
                  <button
                    type="button"
                    aria-pressed={loop.on}
                    onClick={() => setLoop((l) => ({ ...l, on: !l.on }))}
                    className="btn btn-quiet text-[14px]"
                  >
                    <RepeatIcon aria-hidden className="size-4" />
                    A/B loop
                  </button>
                </div>
              </div>
              {loop.on && (
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]" role="group" aria-label="Loop range">
                  {(["a", "b"] as const).map((k) => (
                    <div key={k} className="flex items-center gap-1">
                      <span className="t-mono w-5 font-bold text-(--g-accent)">{k.toUpperCase()}</span>
                      <button
                        type="button"
                        className="btn btn-icon text-(--c-muted) hover:text-(--c-text)"
                        aria-label={`Move ${k.toUpperCase()} one beat earlier`}
                        onClick={() =>
                          setLoop((l) => (k === "a" ? { ...l, a: Math.max(0, l.a - 1) } : { ...l, b: Math.max(l.a + 1, l.b - 1) }))
                        }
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
                        onClick={() =>
                          setLoop((l) =>
                            k === "a" ? { ...l, a: Math.min(l.b - 1, l.a + 1) } : { ...l, b: Math.min(totalBeats, l.b + 1) },
                          )
                        }
                      >
                        <PlusIcon aria-hidden className="size-4" />
                      </button>
                    </div>
                  ))}
                  <span className="text-(--c-muted)">Loops {loop.b - loop.a} beats until you stop.</span>
                </div>
              )}
            </section>
          ) : section.type === "warmup" ? (
            <section className="panel mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-[52ch] text-[16px] text-(--c-muted)">Tune first. Out-of-tune strings make fretted notes sound wrong even when your fingers are right.</p>
              <Link href="/design/tuner" className="btn btn-primary shrink-0">
                <GaugeIcon aria-hidden className="size-5" />
                Open the tuner
              </Link>
            </section>
          ) : null}


          <ol key={`steps-${step}`} className="mt-6 grid max-w-[1000px] gap-x-10 gap-y-2 text-[17px] leading-relaxed xl:grid-cols-2 lg:text-[18px]" aria-label="How to play this step">
            {section.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="t-mono mt-0.5 shrink-0 text-[15px] text-(--g-accent)">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>

          {section.type === "check" && (
            <section aria-labelledby="selfcheck-title" className="panel mt-5 p-5">
              <h2 id="selfcheck-title" className="t-head text-[20px]">
                Self-check, no mic needed
              </h2>
              <p className="mt-1 text-[14px] text-(--c-muted)">
                With the mic, the app would listen for each note and whether it lands on the click. Demo: no mic yet, so answer honestly.
              </p>
              <ol className="mt-4 flex flex-col gap-3">
                {selfCheck.questions.map((q, i) => (
                  <li key={q} className="flex flex-col gap-2 border-t border-(--c-rule) pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <span id={`q-${i}`} className="text-[16px]">
                      {q}
                    </span>
                    <span role="radiogroup" aria-labelledby={`q-${i}`} className="flex gap-2">
                      {[true, false].map((v) => (
                        <button
                          key={String(v)}
                          type="button"
                          role="radio"
                          aria-checked={answers[i] === v}
                          onClick={() => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))}
                          className="btn btn-quiet min-w-20 text-[14px]"
                          aria-pressed={undefined}
                          data-on={answers[i] === v}
                          style={answers[i] === v ? { borderColor: "var(--c-text)", background: "rgba(243,238,230,0.12)" } : undefined}
                        >
                          {answers[i] === v && <CheckIcon aria-hidden className="size-4" />}
                          {v ? "Yes" : "Not yet"}
                        </button>
                      ))}
                    </span>
                  </li>
                ))}
              </ol>
              {answers.every((a) => a !== null) && (
                <p
                  role="status"
                  className={cn(
                    "mt-4 flex items-start gap-2 rounded-xl border p-3 text-[15px]",
                    checkPassed ? "border-(--c-good)/50 text-(--c-text)" : "border-(--c-bad)/50 text-(--c-text)",
                  )}
                >
                  {checkPassed ? (
                    <CircleCheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-(--c-good)" />
                  ) : (
                    <TriangleAlertIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-(--c-bad)" />
                  )}
                  <span>
                    <span className="font-semibold">{checkPassed ? "Passed, self-checked. " : "Not yet. "}</span>
                    {checkPassed ? LESSON.check.onPass : "Drop to 50% speed and try the Low E Stomp again. Landing on the click matters most."}
                  </span>
                </p>
              )}
            </section>
          )}

          {section.type === "log" && (
            <section aria-labelledby="log-title" className="panel mt-6 p-5">
              {finished ? (
                <div role="status" className="flex items-start gap-3">
                  <CircleCheckIcon aria-hidden className="size-7 shrink-0 text-(--c-good)" />
                  <div>
                    <p className="t-head text-[24px]">Lesson done</p>
                    <p className="mt-1 text-[15px] text-(--c-muted)">
                      23 playing minutes counted toward today&apos;s goal (sample). Tomorrow: alternate picking.
                    </p>
                    <Link href="/design/today" className="btn btn-primary mt-4">
                      Back to Today
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <label htmlFor="log" className="t-head text-[20px]">
                    One line about today
                  </label>
                  <textarea
                    id="log"
                    value={log}
                    onChange={(e) => setLog(e.target.value)}
                    placeholder={section.logPrompt}
                    rows={3}
                    className="mt-3 w-full rounded-xl border border-(--c-rule-strong) bg-(--c-ink)/70 p-3 text-[16px] placeholder:text-(--c-muted)"
                  />
                  <button
                    type="button"
                    className="btn btn-primary mt-3"
                    onClick={() => {
                      setFinished(true);
                      chime();
                    }}
                  >
                    Finish lesson
                  </button>
                </>
              )}
            </section>
          )}

          {/* Step navigation */}
          <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-white/[0.06] bg-[rgba(9,8,11,0.9)] px-4 py-3 backdrop-blur-md lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0">
            <button type="button" onClick={() => goto(step - 1)} disabled={step === 0} aria-keyshortcuts="ArrowLeft" className="btn btn-quiet disabled:opacity-40">
              <ChevronLeftIcon aria-hidden className="size-4" />
              Back
            </button>
            <button
              type="button"
              onClick={() => goto(step + 1)}
              disabled={step === sections.length - 1}
              aria-keyshortcuts="ArrowRight"
              className="btn btn-primary disabled:opacity-40"
            >
              Next: {sections[step + 1] ? SECTION_LABEL[sections[step + 1].type] : "done"}
              <ChevronRightIcon aria-hidden className="size-4" />
            </button>
          </div>
        </div>

        {/* Side panel: rig for this part, what's normal, shortcuts */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-[132px] lg:self-start" aria-label="Rig and notes for this part">
          <section aria-labelledby="amp-title" className="panel p-5">
            <h2 id="amp-title" className="t-head text-[20px]">
              Your rig for this part
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <Knob label="Gain" value={2} readOnly valueText="Low, 2" size={72} />
              <Knob label="Guitar vol" value={10} readOnly valueText="Full, 10" size={72} />
              <div className="flex flex-col items-center gap-1">
                <PickupMini position={rig.pickup ? "bridge" : "any"} />
                <span className="text-[12px] font-semibold">Pickup</span>
                <span className="t-mono text-[12px] text-(--c-muted)">{rig.pickup ? "Bridge" : "Any"}</span>
              </div>
            </div>
            <ul className="mt-4 flex flex-col gap-3 border-t border-(--c-rule) pt-4 text-[14px] leading-snug">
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
                  <span className="font-semibold">Guitar volume: {rig.vol.setting.toLowerCase()}.</span>{" "}
                  <span className="text-(--c-muted)">{rig.vol.why}</span>
                </li>
              )}
            </ul>
            <Link href="/design/rig" className="mt-3 inline-flex min-h-11 items-center text-[14px] font-semibold text-(--g-accent) hover:underline">
              Match it on your rig
            </Link>
          </section>

          <section aria-labelledby="normal-title" className="px-1">
            <h2 id="normal-title" className="text-[15px] font-semibold">
              What&apos;s normal on day {LESSON.day}
            </h2>
            <p className="mt-1 text-[14px] leading-relaxed text-(--c-muted)">{LESSON.whatsNormal.today}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-(--c-muted)">{LESSON.whatsNormal.whatToDo}</p>
          </section>

          <section aria-labelledby="keys-title" className="hidden px-1 lg:block">
            <h2 id="keys-title" className="text-[15px] font-semibold">
              Keyboard
            </h2>
            <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-[14px] text-(--c-muted)">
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
          </section>
        </aside>
      </div>
    </div>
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
