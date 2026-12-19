"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GaugeIcon, MinusIcon, PauseIcon, PlayIcon, PlusIcon, RepeatIcon } from "lucide-react";
import { audioNow, click } from "../_lib/audio";
import { BeatClock } from "../_lib/clock";
import { cn } from "@/lib/utils";

/**
 * Tools a guitarist reaches for every session, one tap from home.
 * The metronome works right here; the tuner opens its screen; the looper needs the mic.
 */
export function ToolDock({ className }: { className?: string }) {
  const [bpm, setBpm] = useState(60);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [looperNote, setLooperNote] = useState(false);
  const bpmRef = useRef(bpm);
  const clock = useRef<BeatClock | null>(null);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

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
      () => bpmRef.current,
      (b) => click(b.time, b.index % 4 === 0),
    );
    if (clock.current.start()) setPlaying(true);
  };

  const nudge = (d: number) => setBpm((v) => Math.max(40, Math.min(200, v + d)));

  return (
    <section aria-labelledby="dock-title" className={cn("panel p-5", className)}>
      <h2 id="dock-title" className="t-head mb-4 text-[20px]">
        Tools
      </h2>
      <div className="flex flex-col divide-y divide-(--c-rule)">
        {/* Metronome */}
        <div className="flex items-center gap-3 pb-4">
          <button
            type="button"
            onClick={toggle}
            aria-pressed={playing}
            aria-label={playing ? "Stop metronome" : "Start metronome"}
            className="btn btn-quiet btn-icon size-12 shrink-0"
          >
            {playing ? <PauseIcon aria-hidden className="size-5" /> : <PlayIcon aria-hidden className="size-5" />}
          </button>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="text-[15px] font-semibold">Metronome</span>
            <span aria-hidden className="flex gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "h-2 flex-1 rounded-full transition-[background-color,box-shadow] duration-75",
                    beat === i
                      ? i === 0
                        ? "bg-(--g-accent) shadow-[0_0_12px_var(--g-accent)]"
                        : "bg-(--c-text)"
                      : "bg-(--c-rule-strong)",
                  )}
                />
              ))}
            </span>
          </div>
          <div className="flex items-center" role="group" aria-label="Tempo">
            <button type="button" onClick={() => nudge(-5)} aria-label="Slower by 5 BPM" className="btn btn-icon text-(--c-muted) hover:text-(--c-text)">
              <MinusIcon aria-hidden className="size-4" />
            </button>
            <output aria-live="polite" className="t-mono w-[4.2ch] text-center text-[20px] font-semibold">
              {bpm}
            </output>
            <button type="button" onClick={() => nudge(5)} aria-label="Faster by 5 BPM" className="btn btn-icon text-(--c-muted) hover:text-(--c-text)">
              <PlusIcon aria-hidden className="size-4" />
            </button>
          </div>
        </div>

        {/* Tuner */}
        <Link href="/design/tuner" className="group flex min-h-16 items-center gap-3 py-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-(--c-rule-strong)">
            <GaugeIcon aria-hidden className="size-5" />
          </span>
          <span className="flex flex-col">
            <span className="text-[15px] font-semibold group-hover:text-(--g-accent)">Tuner</span>
            <span className="text-[13px] text-(--c-muted)">Needle or strobe, standard E</span>
          </span>
        </Link>

        {/* Looper */}
        <div className="pt-3">
          <button
            type="button"
            onClick={() => setLooperNote((v) => !v)}
            aria-expanded={looperNote}
            aria-controls="looper-note"
            className="group flex min-h-16 w-full items-center gap-3 text-left"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-(--c-rule-strong)">
              <RepeatIcon aria-hidden className="size-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold group-hover:text-(--g-accent)">Looper</span>
              <span className="text-[13px] text-(--c-muted)">Record a riff, play over it</span>
            </span>
          </button>
          {looperNote && (
            <p id="looper-note" className="mt-2 text-[14px] text-(--c-muted)">
              The looper records through your mic or audio interface. Demo: no mic yet in this preview.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
