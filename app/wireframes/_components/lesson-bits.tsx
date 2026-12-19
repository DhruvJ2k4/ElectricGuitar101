"use client";

import { CheckIcon, ClipboardCheckIcon, EarIcon, CircleAlertIcon, TimerIcon } from "lucide-react";
import type { Exercise } from "./lesson-data";
import { cn } from "@/lib/utils";

const STRING_NAMES = ["e", "B", "G", "D", "A", "E"]; // string 1 (top line) to 6

/** Low-fi tab: six lines, fret numbers on beats. Real renderer (alphaTab vs own SVG) is pending. */
export function TabView({ exercise, className }: { exercise: Exercise; className?: string }) {
  const beats = Math.max(...exercise.notes.map((n) => n.beat + n.duration), exercise.bars * 4);
  const left = 36;
  const gap = 56;
  const width = left + beats * gap + 12;
  const rowH = 24;
  const top = 18;
  const height = top * 2 + rowH * 5;
  const summary = exercise.notes.map((n) => `string ${n.string} fret ${n.fret}`).join(", ");
  return (
    <figure className={cn("w-full", className)}>
      <figcaption className="mb-2 text-sm text-neutral-300">
        {exercise.name} · {exercise.timeSignature} · {exercise.bars} bars
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Tab for ${exercise.name}: ${summary}`}
      >
        {STRING_NAMES.map((name, i) => (
          <g key={name + i}>
            <text x={8} y={top + i * rowH + 5} fill="#a3a3a3" fontSize={14} fontFamily="monospace">
              {name}
            </text>
            <line x1={left} x2={left + exercise.bars * 4 * gap - 12} y1={top + i * rowH} y2={top + i * rowH} stroke="#525252" />
          </g>
        ))}
        {Array.from({ length: exercise.bars + 1 }, (_, b) => {
          const x = left + b * 4 * gap - (b === 0 ? 0 : 12);
          return <line key={b} x1={x} x2={x} y1={top} y2={top + rowH * 5} stroke="#737373" />;
        })}
        {exercise.notes.map((n, i) => {
          const x = left + 16 + n.beat * gap;
          const y = top + (n.string - 1) * rowH;
          return (
            <g key={i}>
              <rect x={x - 11} y={y - 11} width={22} height={22} fill="#171717" />
              <text
                x={x}
                y={y + 6}
                textAnchor="middle"
                fill="#fafafa"
                fontSize={18}
                fontWeight={700}
                fontFamily="monospace"
              >
                {n.fret}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export function TimerPlaceholder({ minutes }: { minutes: number }) {
  return (
    <div className="flex min-h-11 items-center gap-2 rounded-md border border-dashed border-neutral-600 px-3 text-sm">
      <TimerIcon aria-hidden className="size-4" />
      <span className="font-mono tabular-nums">{String(minutes).padStart(2, "0")}:00</span>
      <span className="text-neutral-400">timer (placeholder)</span>
    </div>
  );
}

export function MetronomeToggle({
  on,
  bpm,
  onToggle,
}: {
  on: boolean;
  bpm?: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        "flex min-h-11 items-center justify-between gap-3 rounded-md border px-3 text-sm",
        on ? "border-neutral-100 bg-neutral-800 font-semibold" : "border-neutral-600",
      )}
    >
      <span>Metronome {bpm ? `${bpm} BPM` : ""}</span>
      <span className="font-mono text-xs">{on ? "ON" : "OFF"} · Space</span>
    </button>
  );
}

export type CheckOutcome = "verified-pass" | "self-pass" | "miss";

/** Result label: always icon + text, never colour alone. */
export function CheckResultLabel({ outcome }: { outcome: CheckOutcome }) {
  if (outcome === "miss") {
    return (
      <p className="inline-flex items-center gap-2 rounded-md border border-dashed border-neutral-400 px-3 py-2 text-sm font-semibold">
        <CircleAlertIcon aria-hidden className="size-5" />
        Not yet
      </p>
    );
  }
  const verified = outcome === "verified-pass";
  const Icon = verified ? EarIcon : ClipboardCheckIcon;
  return (
    <p className="inline-flex items-center gap-2 rounded-md border-2 border-neutral-100 px-3 py-2 text-sm font-semibold">
      <Icon aria-hidden className="size-5" />
      {verified ? "Passed · Verified (the app listened)" : "Passed · Self-checked"}
    </p>
  );
}

/** Yes/No questions for the no-mic path. */
export function SelfCheckQuestions({
  questions,
  answers,
  onAnswer,
}: {
  questions: string[];
  answers: (boolean | null)[];
  onAnswer: (index: number, value: boolean) => void;
}) {
  return (
    <ol className="flex flex-col gap-3">
      {questions.map((q, i) => (
        <li key={q}>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm">
              {i + 1}. {q}
            </legend>
            <div className="flex gap-2">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={answers[i] === v}
                  onClick={() => onAnswer(i, v)}
                  className={cn(
                    "min-h-11 min-w-20 rounded-md border px-4 text-sm",
                    answers[i] === v
                      ? "border-neutral-100 bg-neutral-100 font-semibold text-neutral-950"
                      : "border-neutral-600",
                  )}
                >
                  <span className="inline-flex items-center gap-1">
                    {answers[i] === v ? <CheckIcon aria-hidden className="size-4" /> : null}
                    {v ? "Yes" : "No"}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        </li>
      ))}
    </ol>
  );
}
