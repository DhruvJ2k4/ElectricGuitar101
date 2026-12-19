"use client";

import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { MetronomeToggle } from "./lesson-bits";
import { Placeholder } from "./wf";

const STRINGS = [
  { id: "6", note: "E", label: "6 · E" },
  { id: "5", note: "A", label: "5 · A" },
  { id: "4", note: "D", label: "4 · D" },
  { id: "3", note: "G", label: "3 · G" },
  { id: "2", note: "B", label: "2 · B" },
  { id: "1", note: "E", label: "1 · e" },
];

function Needle({ cents }: { cents: number }) {
  // ±50 cents maps to ±60 degrees around the bottom centre.
  const angle = (Math.max(-50, Math.min(50, cents)) / 50) * 60;
  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full max-w-md" aria-hidden>
      <path d="M 20 130 A 100 100 0 0 1 220 130" fill="none" stroke="#404040" strokeWidth="2" />
      {[-50, -25, 0, 25, 50].map((c) => {
        const a = ((c / 50) * 60 * Math.PI) / 180;
        const x1 = 120 + Math.sin(a) * 100;
        const y1 = 130 - Math.cos(a) * 100;
        const x2 = 120 + Math.sin(a) * (c === 0 ? 80 : 88);
        const y2 = 130 - Math.cos(a) * (c === 0 ? 80 : 88);
        return (
          <g key={c}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a3a3a3" strokeWidth={c === 0 ? 3 : 1.5} />
            <text
              x={120 + Math.sin(a) * 114}
              y={134 - Math.cos(a) * 114}
              fill="#a3a3a3"
              fontSize="11"
              textAnchor="middle"
              fontFamily="monospace"
            >
              {c > 0 ? `+${c}` : c}
            </text>
          </g>
        );
      })}
      <line
        x1="120"
        y1="130"
        x2="120"
        y2="40"
        stroke="#fafafa"
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${angle} 120 130)`}
      />
      <circle cx="120" cy="130" r="6" fill="#fafafa" />
    </svg>
  );
}

export function Tuner() {
  const [mode, setMode] = useState<"auto" | string>("auto");
  const [cents, setCents] = useState(-18);
  const [metronome, setMetronome] = useState(false);
  const note = mode === "auto" ? "A" : STRINGS.find((s) => s.id === mode)!.note;
  const inTune = Math.abs(cents) <= 5;
  const state = inTune ? "In tune" : cents < 0 ? "Flat: tune up" : "Sharp: tune down";
  const StateIcon = inTune ? CheckIcon : cents < 0 ? ArrowUpIcon : ArrowDownIcon;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <section aria-label="Tuner reading" className="flex flex-col items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 p-4">
        <p className="text-7xl font-bold lg:text-9xl" aria-label={`Note ${note}`}>
          {note}
        </p>
        <Needle cents={cents} />
        <p
          aria-live="polite"
          className={cn(
            "flex min-h-11 items-center gap-2 rounded-md px-3 text-lg font-semibold",
            inTune ? "border-2 border-neutral-100" : "border border-dashed border-neutral-500",
          )}
        >
          <StateIcon aria-hidden className="size-5" />
          {state} <span className="font-mono text-sm text-neutral-400">({cents > 0 ? `+${cents}` : cents} cents)</span>
        </p>
        <label className="mt-2 flex w-full max-w-md flex-col gap-1 text-xs text-neutral-400">
          Wireframe only: simulate pitch offset
          <input
            type="range"
            min={-50}
            max={50}
            value={cents}
            onChange={(e) => setCents(Number(e.target.value))}
            className="h-11 w-full accent-neutral-200"
          />
        </label>
      </section>

      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">String</legend>
          <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
            {[{ id: "auto", label: "Auto" }, ...STRINGS].map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={mode === s.id}
                onClick={() => setMode(s.id)}
                className={cn(
                  "min-h-11 rounded-md border text-sm",
                  mode === s.id ? "border-neutral-100 bg-neutral-100 font-semibold text-neutral-950" : "border-neutral-600",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>
        <Placeholder label="Input level meter" className="min-h-12" />
        <Placeholder label="Latency (dev only)" className="min-h-11" />
        <MetronomeToggle on={metronome} onToggle={() => setMetronome((m) => !m)} />
      </div>
    </div>
  );
}
