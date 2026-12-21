"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PlayIcon, XIcon } from "lucide-react";
import { StageTab, type StageTabHandle } from "../../design/_components/stage-tab";
import { playBandBeat, setBandLevel } from "../../design/_lib/band";
import { audioNow, click, pluck, stringFreq } from "../../design/_lib/audio";
import { BeatClock } from "../../design/_lib/clock";
import { usePrefersReducedMotion } from "../../design/_lib/hooks";
import { tasterExercise } from "@/lib/curriculum";
import { updateProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

const EX = tasterExercise();
const BPM = 84;
const COUNT = 4;
const PASSES = 4;
const BEATS = EX.bars * 4;
const TOTAL = COUNT + PASSES * BEATS;

/**
 * The 2-minute no-guitar taster for link visitors: the band plays, the first riff
 * from Lesson 1 scrolls past, and every tap (screen, Space, any key) plays the
 * next note of the riff through a little amp crunch. Timing is judged against the
 * click, so the score is honest even though the notes are always right.
 */
export function Taster() {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [count, setCount] = useState<number | null>(null);
  const [score, setScore] = useState({ clean: 0, total: 0 });
  const [activeBeat, setActiveBeat] = useState<number | null>(null);
  const tab = useRef<StageTabHandle>(null);
  const clock = useRef<BeatClock | null>(null);
  const t0 = useRef(0);
  const spb = 60 / BPM;
  /** Notes already played, keyed by absolute beat. */
  const played = useRef(new Set<number>());

  const stop = useCallback(() => {
    clock.current?.stop();
    clock.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const start = () => {
    played.current.clear();
    setScore({ clean: 0, total: 0 });
    tab.current?.clearMarks();
    setBandLevel(0.7);
    const c = new BeatClock(
      () => BPM,
      (b) => {
        if (b.index === 0) t0.current = b.time;
        if (b.index < COUNT) {
          click(b.time, b.index === 0, 0.6);
          return;
        }
        if (b.index >= TOTAL) return;
        const pos = (b.index - COUNT) % BEATS;
        const note = [...EX.notes].reverse().find((n) => n.beat <= pos) ?? EX.notes[0];
        playBandBeat(b.time, b.secondsPerBeat, pos, stringFreq(note.string, note.fret) / 2, { drums: true, bass: true, extra: b.index >= COUNT + 2 * BEATS });
      },
    );
    if (!c.start()) return;
    clock.current = c;
    setPhase("play");
  };

  // Picture: count-in, then the playhead.
  useEffect(() => {
    if (phase !== "play") return;
    let raf = 0;
    let lastBeat = -1;
    const loop = () => {
      const beat = (audioNow() - t0.current) / spb;
      if (t0.current && beat >= TOTAL + 0.5) {
        stop();
        setPhase("done");
        updateProgress({ tasterDone: true });
        return;
      }
      if (beat < COUNT) {
        setCount(beat < 0 ? null : Math.floor(beat));
        tab.current?.setPos(null);
      } else {
        setCount(null);
        const pos = (beat - COUNT) % BEATS;
        tab.current?.setPos(pos);
        const b = Math.floor(pos);
        if (b !== lastBeat) setActiveBeat((lastBeat = b));
        // Notes the player let pass count as misses.
        for (const n of EX.notes) {
          const abs = COUNT + Math.floor((beat - COUNT) / BEATS) * BEATS + n.beat;
          if (beat - abs > 0.5 && beat - abs < 1 && !played.current.has(abs)) {
            played.current.add(abs);
            tab.current?.mark(n.beat, "miss");
            setScore((s) => ({ ...s, total: s.total + 1 }));
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, spb, stop]);

  const hit = useCallback(() => {
    if (phase !== "play") return;
    const beat = (audioNow() - t0.current) / spb;
    if (beat < COUNT - 0.5) return;
    // Nearest unplayed note within half a beat; otherwise the next one, unjudged.
    let best: { abs: number; n: (typeof EX.notes)[number] } | null = null;
    const pass = Math.floor((beat - COUNT) / BEATS);
    for (const k of [pass - 1, pass, pass + 1]) {
      if (k < 0 || k >= PASSES) continue;
      for (const n of EX.notes) {
        const abs = COUNT + k * BEATS + n.beat;
        if (played.current.has(abs)) continue;
        if (!best || Math.abs(abs - beat) < Math.abs(best.abs - beat)) best = { abs, n };
      }
    }
    if (!best) return;
    pluck(stringFreq(best.n.string, best.n.fret), { tone: 0.95, gain: 0.7 });
    const off = (best.abs - beat) * spb;
    if (Math.abs(off) > spb * 0.5) return;
    played.current.add(best.abs);
    const v = Math.abs(off) <= 0.09 ? "clean" : off > 0 ? "early" : "late";
    tab.current?.mark(best.n.beat, v);
    setScore((s) => ({ clean: s.clean + (v === "clean" ? 1 : 0), total: s.total + 1 }));
  }, [phase, spb]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.key === "Tab" || e.key === "Escape") return;
      if (phase === "play") {
        e.preventDefault();
        hit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hit, phase]);

  const totalNotes = PASSES * EX.notes.length;

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col">
      <header className="flex h-16 items-center justify-between px-3 sm:px-6">
        <Link href="/" aria-label="Close taster" className="btn btn-icon text-(--c-muted) hover:text-(--c-text)">
          <XIcon aria-hidden className="size-6" />
        </Link>
        <p className="text-[14px] text-(--c-muted)">No guitar needed</p>
        <span className="w-11" />
      </header>

      {phase === "intro" && (
        <div className="mx-auto flex w-full max-w-[900px] flex-1 flex-col justify-center gap-6 px-5 pb-16">
          <h1 className="t-display text-[48px] sm:text-[84px]">Play your first riff. Right now.</h1>
          <p className="max-w-[44ch] text-[18px] text-(--c-muted)">
            The band plays. You tap on each note, anywhere on the screen or any key. Same riff you&apos;ll play on your guitar in lesson 1.
          </p>
          <button type="button" onClick={start} className="btn btn-primary min-h-15 self-start px-9 text-[19px]">
            <PlayIcon aria-hidden className="size-5 fill-current" />
            Start, sound on
          </button>
        </div>
      )}

      {phase !== "intro" && (
        <div className="flex flex-1 flex-col">
          <div className="px-2 sm:px-6">
            <StageTab exercise={EX} activeBeat={activeBeat} reduced={reduced} loop={{ a: 0, b: BEATS, on: false }} handleRef={tab} />
          </div>
          {phase === "play" ? (
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                hit();
              }}
              className="relative m-3 flex flex-1 touch-none flex-col items-center justify-center rounded-[28px] border border-(--c-rule) bg-[radial-gradient(60%_70%_at_50%_60%,color-mix(in_oklab,var(--g-accent)_22%,transparent),transparent_75%)] select-none sm:m-6"
              aria-label="Tap to play the next note"
            >
              {count !== null ? (
                <span aria-live="assertive" className="t-display text-[120px] leading-none">
                  {["Ready", "3", "2", "1"][count]}
                </span>
              ) : (
                <>
                  <span className="t-display text-[44px] sm:text-[64px]">Tap</span>
                  <span className="t-mono mt-2 text-[18px] text-(--c-muted)">
                    {score.clean} on the beat
                  </span>
                </>
              )}
            </button>
          ) : (
            <div className="mx-auto flex w-full max-w-[900px] flex-1 flex-col justify-center gap-5 px-5 pb-12">
              <p className="t-mono text-[56px] leading-none font-semibold">
                {score.clean}
                <span className="ml-2 text-[22px] font-normal text-(--c-muted)">of {totalNotes} on the beat</span>
              </p>
              <h2 className="t-display text-[40px] sm:text-[64px]">That&apos;s lesson 1&apos;s riff.</h2>
              <p className="max-w-[46ch] text-[17px] text-(--c-muted)">
                With your guitar it takes a few tries, and your fingertips will feel it. That&apos;s normal. Day one ends with this riff and the band.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link href="/paywall?from=taster" className="btn btn-primary min-h-14 px-8 text-[18px]">
                  Continue
                </Link>
                <button type="button" onClick={start} className={cn("btn btn-quiet min-h-14 px-6 text-[16px]")}>
                  Play it again
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
