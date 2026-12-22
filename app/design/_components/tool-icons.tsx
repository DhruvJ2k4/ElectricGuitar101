"use client";

import { useBase } from "../_lib/base";
import Link from "next/link";
import { useState } from "react";
import { GaugeIcon, RepeatIcon } from "lucide-react";
import { Pendulum, useMetronome } from "./metronome";
import { cn } from "@/lib/utils";

/**
 * The tools dock, folded to three icons: tuner, metronome (works right here at
 * 60 BPM: the icon is the same pendulum as everywhere else, swinging on the
 * scheduled click), looper (needs the mic, so it says so).
 */
export function ToolIcons({ className }: { className?: string }) {
  const base = useBase();
  const [looperNote, setLooperNote] = useState(false);
  const metro = useMetronome(60);
  const playing = metro.playing;
  const toggle = metro.toggle;

  const item = "relative flex size-11 sm:size-12 items-center justify-center rounded-full border border-(--c-rule) bg-(--c-tolex)/60 text-(--c-text) transition-colors hover:border-(--c-rule-strong)";

  return (
    <div className={cn("relative flex shrink-0 items-center gap-1.5 sm:gap-2", className)} role="group" aria-label="Tools">
      <Link href={`${base}/tuner`} aria-label="Tuner" title="Tuner" className={item}>
        <GaugeIcon aria-hidden className="size-5" />
      </Link>
      <button type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Stop metronome, 60 BPM" : "Metronome, 60 BPM"} title="Metronome" className={cn(item, playing && "border-(--g-accent)")}>
        <Pendulum clock={metro.clock} running={playing} bpm={60} variant="icon" className="h-[26px] w-auto" />
      </button>
      {/* No looper yet, so only the preview shows its button. */}
      {base && <button
        type="button"
        onClick={() => setLooperNote((v) => !v)}
        aria-expanded={looperNote}
        aria-controls="looper-note"
        aria-label="Looper"
        title="Looper"
        className={item}
      >
        <RepeatIcon aria-hidden className="size-5" />
      </button>}
      {looperNote && (
        <p id="looper-note" role="status" className="absolute right-0 bottom-full mb-2 w-[220px] rounded-2xl border border-(--c-rule-strong) bg-(--c-tolex-2) p-3 text-[14px] shadow-xl">
          The looper records through your mic. It arrives with the audio build.
        </p>
      )}
    </div>
  );
}
