"use client";

import { useLayoutEffect, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { lesson, selfCheckPasses } from "./lesson-data";
import { CheckResultLabel, MetronomeToggle, SelfCheckQuestions, TimerPlaceholder } from "./lesson-bits";
import { WfButton, WfLink } from "./wf";

// Minutes per step come from docs/game-design.md section 7: 1 min tuning, 3 min drill, 1 min check.
const STEP_MINUTES = [1, 3, 1];

export function QuickLesson() {
  const v = lesson.noTimeVariant;
  const questions = lesson.check.selfCheckAlternative.questions;
  const [step, setStep] = useState(0);
  const [metronome, setMetronome] = useState(false);
  const [answers, setAnswers] = useState<(boolean | null)[]>(questions.map(() => null));
  const [done, setDone] = useState(false);

  useLayoutEffect(
    () => () => {
      setStep(0);
      setMetronome(false);
      setAnswers(questions.map(() => null));
      setDone(false);
    },
    [questions],
  );

  const last = step === v.steps.length - 1;
  const allAnswered = answers.every((a) => a !== null);

  if (done) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 lg:py-10">
        <h1 className="text-2xl font-semibold">5 minutes done</h1>
        <CheckResultLabel outcome={selfCheckPasses(answers) ? "self-pass" : "miss"} />
        <ul className="list-disc pl-5 text-sm text-neutral-300">
          {v.keepsStreak ? <li>Counts as a practice day. Streak kept.</li> : null}
          {v.advancesMap ? null : <li>The map doesn&apos;t move. The full lesson is waiting for you.</li>}
        </ul>
        <WfLink href="/wireframes/journey" variant="primary">
          Back to the map
        </WfLink>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4 pb-28 lg:py-8">
      <header className="flex items-center gap-3">
        <WfLink href="/wireframes/journey" variant="ghost" aria-label="Exit, back to Journey">
          <ArrowLeftIcon aria-hidden className="size-4" /> Exit
        </WfLink>
        <div>
          <p className="text-sm font-semibold">Only {v.minutes} minutes · {lesson.title}</p>
          <p className="text-xs text-neutral-400">Keeps your streak. Doesn&apos;t move the map.</p>
        </div>
      </header>

      <p className="font-mono text-xs text-neutral-400" aria-live="polite">
        Step {step + 1} of {v.steps.length} · {STEP_MINUTES[step]} min
      </p>
      <h1 className="text-3xl font-semibold lg:text-4xl">{v.steps[step]}</h1>

      <div className="flex flex-col gap-2 sm:flex-row">
        <TimerPlaceholder minutes={STEP_MINUTES[step]} />
        {step > 0 ? <MetronomeToggle on={metronome} bpm={v.tempoBpm} onToggle={() => setMetronome((m) => !m)} /> : null}
      </div>

      {last ? (
        <SelfCheckQuestions
          questions={questions}
          answers={answers}
          onAnswer={(i, val) => setAnswers((a) => a.map((x, j) => (j === i ? val : x)))}
        />
      ) : null}

      <div className="fixed inset-x-0 bottom-0 flex gap-2 border-t border-neutral-700 bg-neutral-950 p-3 lg:static lg:border-0 lg:bg-transparent lg:p-0">
        <WfButton className="flex-1 lg:flex-none" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          <ArrowLeftIcon aria-hidden className="size-4" /> Back
        </WfButton>
        {last ? (
          <WfButton variant="primary" className="flex-1 lg:flex-none" disabled={!allAnswered} onClick={() => setDone(true)}>
            Finish
          </WfButton>
        ) : (
          <WfButton variant="primary" className="flex-1 lg:flex-none" onClick={() => setStep((s) => s + 1)}>
            Next <ArrowRightIcon aria-hidden className="size-4" />
          </WfButton>
        )}
      </div>
    </main>
  );
}
