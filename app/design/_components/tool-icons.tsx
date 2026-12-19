"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GaugeIcon, RepeatIcon } from "lucide-react";
import { audioNow, click } from "../_lib/audio";
import { BeatClock } from "../_lib/clock";
import { cn } from "@/lib/utils";

function MetronomeGlyph() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M9 3 h6 l4 18 H5 Z" />
      <path d="M12 16 L17 6" />
      <path d="M7.5 16 h9" />
    </svg>
  );
}

/**
 * The tools dock, folded to three icons: tuner, metronome (works right here at
 * 60 BPM, with a beat light), looper (needs the mic, so it says so).
 */
export function ToolIcons({ className }: { className?: string }) {
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [looperNote, setLooperNote] = useState(false);
  const clock = useRef<BeatClock | null>(null);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const loop = () => {
      const b = clock.current?.current(audioNow());
      setBeat(b ? b.index % 4 : -1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  useEffect(() => () => clock.current?.stop(), []);

  const toggle = () => {
    if (playing) {
      clock.current?.stop();
      setPlaying(false);
      setBeat(-1);
      return;
    }
    clock.current ??= new BeatClock(
      () => 60,
      (b) => click(b.time, b.index % 4 === 0),
    );
    if (clock.current.start()) setPlaying(true);
  };

  const item = "relative flex size-11 sm:size-12 items-center justify-center rounded-full border border-(--c-rule) bg-(--c-tolex)/60 text-(--c-text) transition-colors hover:border-(--c-rule-strong)";

  return (
    <div className={cn("relative flex shrink-0 items-center gap-1.5 sm:gap-2", className)} role="group" aria-label="Tools">
      <Link href="/design/tuner" aria-label="Tuner" title="Tuner" className={item}>
        <GaugeIcon aria-hidden className="size-5" />
      </Link>
      <button type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Stop metronome, 60 BPM" : "Metronome, 60 BPM"} title="Metronome" className={cn(item, playing && "border-(--g-accent)")}>
        <MetronomeGlyph />
        <span
          aria-hidden
          className={cn(
            "absolute top-1.5 right-1.5 size-2 rounded-full transition-colors duration-75",
            beat === 0 ? "bg-(--g-accent)" : beat > 0 ? "bg-(--c-text)" : playing ? "bg-(--c-rule-strong)" : "bg-transparent",
          )}
        />
      </button>
      <button
        type="button"
        onClick={() => setLooperNote((v) => !v)}
        aria-expanded={looperNote}
        aria-controls="looper-note"
        aria-label="Looper"
        title="Looper"
        className={item}
      >
        <RepeatIcon aria-hidden className="size-5" />
      </button>
      {looperNote && (
        <p id="looper-note" role="status" className="absolute right-0 bottom-full mb-2 w-[220px] rounded-2xl border border-(--c-rule-strong) bg-(--c-tolex-2) p-3 text-[14px] shadow-xl">
          The looper records through your mic. It arrives with the audio build.
        </p>
      )}
    </div>
  );
}
