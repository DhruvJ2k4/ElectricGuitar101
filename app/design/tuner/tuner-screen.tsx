"use client";

import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { HeadstockTuner } from "../_components/headstock-tuner";
import { uiTick } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { SAMPLE_GUITAR, type GuitarType } from "../_theme/guitars";
import { cn } from "@/lib/utils";

type Mode = "needle" | "strobe";

/**
 * Tuner (v8): the learner's own headstock with the peg to turn lit up, one big
 * number under a needle, the string found from what you pluck. Strobe is an
 * advanced switch. Same component as the lesson warm-up, so tuning looks the same
 * everywhere. Mic is optional: "Tune by ear" works without one.
 */
export function TunerScreen({ guitar = SAMPLE_GUITAR }: { guitar?: GuitarType } = {}) {
  const [mode, setMode] = useState<Mode>("needle");
  const [run, setRun] = useState(0);
  const reduced = usePrefersReducedMotion();

  return (
    <div className="relative isolate mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1240px] flex-col px-4 pt-5 pb-12 sm:px-6 lg:px-10 lg:pt-10">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="stage-light" />
      </div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="t-display text-[48px] sm:text-[72px]">Tuner</h1>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => (uiTick(), setRun((r) => r + 1))} aria-label="Start over" className="btn btn-quiet px-4 text-[14px] whitespace-nowrap max-sm:w-11 max-sm:px-0">
            <RotateCcwIcon aria-hidden className="size-4" />
            <span className="max-sm:sr-only">Start over</span>
          </button>
          <div role="radiogroup" aria-label="Display" className="flex rounded-full border border-(--c-rule-strong) p-1">
            {(["needle", "strobe"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                tabIndex={mode === m ? 0 : -1}
                onClick={() => (uiTick(), setMode(m))}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    setMode(m === "needle" ? "strobe" : "needle");
                  }
                }}
                className={cn("min-h-11 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition-colors", mode === m ? "bg-(--c-text) text-(--c-ink)" : "text-(--c-muted) hover:text-(--c-text)")}
              >
                {m === "strobe" ? (
                  <>
                    Strobe<span className="hidden sm:inline"> · advanced</span>
                  </>
                ) : (
                  "Needle"
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-center">
        <HeadstockTuner key={run} guitar={guitar} variant="full" reduced={reduced} strobe={mode === "strobe"} />
      </div>

      <p className="mt-8 max-w-[62ch] text-[14px] leading-relaxed text-(--c-muted)">
        Tune up to the note: if you go past it, drop below and come back up. The string holds pitch better that way. Everything is heard on this device; nothing is recorded.
      </p>
    </div>
  );
}
