"use client";

import { useId, useState } from "react";
import { Volume2Icon } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlLabel, lesson } from "./lesson-data";
import { Box, WfButton } from "./wf";

/** Low-fi knob: a circle with a pointer, driven by a labelled range input (arrow keys work). */
function Knob({ label, value, onChange, help }: { label: string; value: number; onChange: (v: number) => void; help?: string }) {
  const id = useId();
  const angle = -135 + (value / 10) * 270;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 48 48" className="size-14" aria-hidden>
        <circle cx="24" cy="24" r="20" fill="#171717" stroke="#737373" strokeWidth="2" />
        <line x1="24" y1="24" x2="24" y2="8" stroke="#fafafa" strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} 24 24)`} />
      </svg>
      <label htmlFor={id} className="text-sm font-medium">
        {label} <span className="font-mono text-neutral-300">{value}</span>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-24 accent-neutral-200"
      />
      {help ? <p className="max-w-32 text-center text-xs text-neutral-400">{help}</p> : null}
    </div>
  );
}

const PICKUP_POSITIONS = ["1 Bridge", "2", "3 Middle", "4", "5 Neck"];
const AMP_KNOBS = ["Gain", "Bass", "Mid", "Treble", "Volume", "Reverb"] as const;

export function Rig() {
  const [pickup, setPickup] = useState(0);
  const [gVol, setGVol] = useState(10);
  const [gTone, setGTone] = useState(10);
  const [amp, setAmp] = useState<Record<(typeof AMP_KNOBS)[number], number>>({
    Gain: 2,
    Bass: 5,
    Mid: 5,
    Treble: 5,
    Volume: 3,
    Reverb: 1,
  });
  const [matched, setMatched] = useState<Record<string, boolean>>({});

  return (
    <div className="flex flex-col gap-4">
      <Box aria-labelledby="guitar-title">
        <h2 id="guitar-title" className="mb-3 text-lg font-semibold">
          Guitar · Strat-style, HSS, 5-way
        </h2>
        <fieldset className="mb-4">
          <legend className="mb-2 text-sm font-medium">Pickup selector</legend>
          <div className="grid grid-cols-5 gap-1">
            {PICKUP_POSITIONS.map((p, i) => (
              <button
                key={p}
                type="button"
                aria-pressed={pickup === i}
                onClick={() => setPickup(i)}
                className={cn(
                  "min-h-11 rounded-md border px-1 text-xs",
                  pickup === i ? "border-neutral-100 bg-neutral-100 font-semibold text-neutral-950" : "border-neutral-600",
                )}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-neutral-400">
            Bridge: tighter and brighter. Neck: rounder and warmer.
          </p>
        </fieldset>
        <div className="flex flex-wrap items-start gap-6">
          <Knob label="Volume" value={gVol} onChange={setGVol} help="Master level from the guitar. Roll back to clean up." />
          <Knob label="Tone" value={gTone} onChange={setGTone} help="Lower takes off the treble." />
          <WfButton className="self-center">
            <Volume2Icon aria-hidden className="size-4" /> Hear the difference (sound placeholder)
          </WfButton>
        </div>
      </Box>

      <Box aria-labelledby="amp-title">
        <h2 id="amp-title" className="text-lg font-semibold">
          Amp · generic face
        </h2>
        <p className="mb-3 text-xs text-neutral-400">Swaps to your amp&apos;s real layout once docs/gear.md is filled in.</p>
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
          {AMP_KNOBS.map((k) => (
            <Knob key={k} label={k} value={amp[k]} onChange={(v) => setAmp((a) => ({ ...a, [k]: v }))} />
          ))}
        </div>
        <p className="mt-3 text-xs text-neutral-400">Real build: drag, scroll or arrow keys, with detents and sound.</p>
      </Box>

      <Box aria-labelledby="suggest-title">
        <h2 id="suggest-title" className="text-lg font-semibold">
          Lesson {lesson.day} suggests
        </h2>
        <p className="mb-3 text-sm text-neutral-400">Match my amp: tick each one when your rig matches.</p>
        <ul className="flex flex-col gap-2">
          {lesson.rigNotes.filter((r) => r.control !== "other").map((r) => (
            <li key={r.control}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-neutral-700 p-3">
                <input
                  type="checkbox"
                  checked={!!matched[r.control]}
                  onChange={(e) => setMatched((m) => ({ ...m, [r.control]: e.target.checked }))}
                  className="mt-0.5 size-5 shrink-0 accent-neutral-200"
                />
                <span className="text-sm">
                  <span className="font-semibold">
                    {controlLabel[r.control] ?? r.control}: {r.setting}
                  </span>
                  <span className="block text-neutral-400">{r.why}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </Box>
    </div>
  );
}
