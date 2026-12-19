"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, MicIcon, ClipboardListIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlLabel, findExercise, lesson, sectionLabel, selfCheckPasses } from "./lesson-data";
import {
  CheckResultLabel,
  MetronomeToggle,
  SelfCheckQuestions,
  TabView,
  TimerPlaceholder,
  type CheckOutcome,
} from "./lesson-bits";
import { Kbd, Placeholder, WfButton, WfLink } from "./wf";

type CheckMode = null | "listen" | "self";

function isTypingTarget(t: EventTarget | null) {
  if (!(t instanceof HTMLElement)) return false;
  return ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable;
}

export function LessonPlayer() {
  const sections = lesson.sections;
  const [index, setIndex] = useState(0);
  const [metronome, setMetronome] = useState(false);
  const [checkMode, setCheckMode] = useState<CheckMode>(null);
  const [outcome, setOutcome] = useState<CheckOutcome | null>(null);
  const [answers, setAnswers] = useState<(boolean | null)[]>(
    lesson.check.selfCheckAlternative.questions.map(() => null),
  );
  const [log, setLog] = useState("");
  const [finished, setFinished] = useState(false);

  // Next.js keeps hidden routes alive (Activity). Start fresh each time the player is left.
  useLayoutEffect(() => {
    return () => {
      setIndex(0);
      setMetronome(false);
      setCheckMode(null);
      setOutcome(null);
      setAnswers(lesson.check.selfCheckAlternative.questions.map(() => null));
      setLog("");
      setFinished(false);
    };
  }, []);

  const section = sections[index];
  const isLast = index === sections.length - 1;

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(sections.length - 1, Math.max(0, i + delta)));
    },
    [sections.length],
  );

  useEffect(() => {
    if (finished) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === " ") {
        // Space is the metronome everywhere in the player (music-stand use). Enter still activates buttons.
        e.preventDefault();
        if (!e.repeat) setMetronome((m) => !m);
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      // Stop a focused button from also firing its click on Space release.
      if (e.key === " " && !isTypingTarget(e.target)) e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [go, finished]);

  if (finished) {
    return <LessonDone outcome={outcome} wroteLog={log.trim().length > 0} />;
  }

  const exercise =
    section.exercise ?? (section.type === "check" ? findExercise(lesson.check.exerciseRef) : undefined);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-neutral-800 px-3 py-2 lg:px-6">
        <WfLink href="/wireframes/journey" variant="ghost" aria-label="Exit lesson, back to Journey">
          <ArrowLeftIcon aria-hidden className="size-4" /> Exit
        </WfLink>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{lesson.title}</p>
          <p className="text-xs text-neutral-400">
            Day {lesson.day} · {lesson.durationMinutes} min · {lesson.playingMinutes} min playing
          </p>
        </div>
      </header>

      <nav aria-label="Lesson sections" className="border-b border-neutral-800 px-3 py-2 lg:px-6">
        <ol className="flex gap-1 overflow-x-auto">
          {sections.map((s, i) => {
            const done = i < index;
            const current = i === index;
            return (
              <li key={s.type} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs",
                    current && "border-neutral-100 font-semibold text-neutral-50",
                    done && "border-neutral-700 text-neutral-300",
                    !current && !done && "border-dashed border-neutral-700 text-neutral-400",
                  )}
                >
                  {done ? <CheckIcon aria-hidden className="size-3.5" /> : <span aria-hidden>{i + 1}</span>}
                  <span className={current ? undefined : "sr-only sm:not-sr-only"}>{sectionLabel[s.type] ?? s.type}</span>
                  {done ? <span className="sr-only">(done)</span> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid flex-1 gap-4 p-3 pb-28 lg:grid-cols-[7fr_3fr] lg:gap-6 lg:p-6">
        {/* Visual area: ~70% on laptop, readable from 1.5 m */}
        <section aria-labelledby="section-title" className="flex flex-col gap-4">
          <div>
            <p className="font-mono text-xs text-neutral-400">
              {index + 1} of {sections.length} · {sectionLabel[section.type]} · {section.minutes} min
              {section.playing ? " · playing" : ""}
            </p>
            <h1 id="section-title" className="mt-1 text-2xl font-semibold lg:text-4xl">
              {section.title}
            </h1>
          </div>

          <div className="rounded-lg border border-neutral-700 bg-neutral-900 p-3 lg:p-6">
            {section.type === "log" ? (
              <label className="flex flex-col gap-2">
                <span className="text-sm text-neutral-300">{section.steps[0]}</span>
                <textarea
                  value={log}
                  onChange={(e) => setLog(e.target.value)}
                  placeholder={section.logPrompt}
                  rows={3}
                  className="rounded-md border border-neutral-600 bg-neutral-950 p-3 text-base"
                />
              </label>
            ) : exercise ? (
              <TabView exercise={exercise} />
            ) : (
              <Placeholder label="Big visual" className="min-h-40">
                Tuner + fretboard (fingers 1, 2, 3 on string 6)
              </Placeholder>
            )}
          </div>

          {section.type !== "log" ? (
            <ol className="flex list-decimal flex-col gap-2 pl-6 text-base lg:text-xl">
              {section.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          ) : null}

          {section.type === "check" ? (
            <CheckPanel
              mode={checkMode}
              outcome={outcome}
              answers={answers}
              onMode={(m) => {
                setCheckMode(m);
                setOutcome(null);
              }}
              onOutcome={setOutcome}
              onAnswer={(i, v) => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))}
            />
          ) : null}

        </section>

        {/* Controls: right edge on laptop */}
        <aside aria-label="Lesson controls" className="flex flex-col gap-3">
          <TimerPlaceholder minutes={section.minutes} />
          {section.tempoBpm || section.playing ? (
            <MetronomeToggle on={metronome} bpm={section.tempoBpm} onToggle={() => setMetronome((m) => !m)} />
          ) : null}

          {section.rigCallouts?.map((r) => (
            <div key={r.control} className="rounded-md border border-neutral-700 p-3 text-sm">
              <p className="font-mono text-xs text-neutral-400">Rig · {controlLabel[r.control] ?? r.control}</p>
              <p className="font-semibold">{r.setting}</p>
              <p className="text-neutral-300">{r.why}</p>
            </div>
          ))}

          {section.type === "new-skill" ? (
            <details className="rounded-md border border-neutral-700 p-3 text-sm">
              <summary className="min-h-11 cursor-pointer content-center font-semibold">What&apos;s normal today</summary>
              <p className="mt-2 text-neutral-300">{lesson.whatsNormal.today}</p>
              <p className="mt-2 text-neutral-300">{lesson.whatsNormal.typicalDuration}</p>
              <p className="mt-2 text-neutral-300">{lesson.whatsNormal.whatToDo}</p>
            </details>
          ) : null}

          <div className="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-neutral-700 bg-neutral-950 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:mt-auto lg:border-0 lg:bg-transparent lg:p-0">
            <WfButton onClick={() => go(-1)} disabled={index === 0} className="flex-1">
              <ArrowLeftIcon aria-hidden className="size-4" /> Back
            </WfButton>
            {isLast ? (
              <WfButton variant="primary" onClick={() => setFinished(true)} className="flex-1">
                Save and finish
              </WfButton>
            ) : (
              <WfButton variant="primary" onClick={() => go(1)} className="flex-1">
                Next <ArrowRightIcon aria-hidden className="size-4" />
              </WfButton>
            )}
          </div>
          <p className="hidden text-xs text-neutral-400 lg:block">
            <Kbd>←</Kbd> <Kbd>→</Kbd> previous / next · <Kbd>Space</Kbd> metronome · <Kbd>Enter</Kbd> press a button
          </p>
        </aside>
      </div>
    </div>
  );
}

function CheckPanel({
  mode,
  outcome,
  answers,
  onMode,
  onOutcome,
  onAnswer,
}: {
  mode: CheckMode;
  outcome: CheckOutcome | null;
  answers: (boolean | null)[];
  onMode: (m: CheckMode) => void;
  onOutcome: (o: CheckOutcome | null) => void;
  onAnswer: (i: number, v: boolean) => void;
}) {
  const { check } = lesson;
  const allAnswered = answers.every((a) => a !== null);
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-neutral-700 p-3 lg:p-4">
      <p className="text-sm text-neutral-300">
        Pass: {check.passCriteria.passes} times at {check.passCriteria.tempoBpm} BPM, at least{" "}
        {Math.round(check.passCriteria.minNoteAccuracy * 100)}% of notes right, within{" "}
        {check.passCriteria.timingToleranceMs} ms of the click.
      </p>
      <div className="flex flex-wrap gap-2">
        <WfButton aria-pressed={mode === "listen"} onClick={() => onMode("listen")} variant={mode === "listen" ? "primary" : "secondary"}>
          <MicIcon aria-hidden className="size-4" /> Let the app listen
        </WfButton>
        <WfButton aria-pressed={mode === "self"} onClick={() => onMode("self")} variant={mode === "self" ? "primary" : "secondary"}>
          <ClipboardListIcon aria-hidden className="size-4" /> No mic: self-check
        </WfButton>
      </div>

      {mode === "listen" ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm">{check.instructions[0]}</p>
          <Placeholder label="Count-in, then live note-by-note marks" className="min-h-16" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Wireframe only: simulate a result">
            <span className="w-full text-xs text-neutral-400">Wireframe only: simulate a result</span>
            <WfButton onClick={() => onOutcome("verified-pass")}>Simulate pass</WfButton>
            <WfButton onClick={() => onOutcome("miss")}>Simulate miss</WfButton>
          </div>
        </div>
      ) : null}

      {mode === "self" ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm">{check.selfCheckAlternative.instructions}</p>
          <SelfCheckQuestions questions={check.selfCheckAlternative.questions} answers={answers} onAnswer={onAnswer} />
          <p className="text-xs text-neutral-400">Pass rule: {check.selfCheckAlternative.passRule}</p>
          <WfButton
            variant="secondary"
            disabled={!allAnswered}
            onClick={() => onOutcome(selfCheckPasses(answers) ? "self-pass" : "miss")}
          >
            See result
          </WfButton>
        </div>
      ) : null}

      <div aria-live="polite" className="flex flex-col gap-2">
        {outcome ? (
          <>
            <CheckResultLabel outcome={outcome} />
            <p className="text-base">{outcome === "miss" ? check.onMiss : check.onPass}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}

function LessonDone({ outcome, wroteLog }: { outcome: CheckOutcome | null; wroteLog: boolean }) {
  const playingXp = lesson.playingMinutes * 10;
  const checkXp = outcome === "verified-pass" ? 50 : outcome === "self-pass" ? 30 : 0;
  const logXp = wroteLog ? 5 : 0;
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 lg:py-10">
      <h1 className="text-2xl font-semibold">Lesson done</h1>
      <p className="text-neutral-300">{lesson.title}</p>
      {outcome ? <CheckResultLabel outcome={outcome} /> : <p className="text-sm">Check skipped. It comes back in the next review.</p>}
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 rounded-lg border border-neutral-700 p-4 text-sm">
        <dt>Playing minutes ({lesson.playingMinutes} × 10)</dt>
        <dd className="text-right font-mono">+{playingXp} XP</dd>
        <dt>Check</dt>
        <dd className="text-right font-mono">+{checkXp} XP</dd>
        <dt>Log line</dt>
        <dd className="text-right font-mono">+{logXp} XP</dd>
      </dl>
      <Placeholder label="On return to the map" className="min-h-20">
        Node fills in · XP counts up from playing minutes · streak ticks · goal ring fills
      </Placeholder>
      <WfLink href="/wireframes/journey" variant="primary">
        Back to the map
      </WfLink>
    </main>
  );
}
