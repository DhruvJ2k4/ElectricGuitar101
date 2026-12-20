"use client";

import { useCallback, useEffect, useId, useRef, useState, type RefObject } from "react";
import { audibleNow, click } from "../_lib/audio";
import { BeatClock, type ScheduledBeat } from "../_lib/clock";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { r2 } from "../_lib/music";
import { cn } from "@/lib/utils";

/**
 * One metronome, used everywhere (onboarding, Today, lesson).
 *
 * Sync: the click is scheduled ahead on the AudioContext clock (BeatClock). The
 * picture never runs its own timer: each animation frame reads `audibleNow()` (the
 * audio-clock time of what's leaving the speaker) and looks up the scheduled beat,
 * so the swing and the beat lights land on the click, not near it.
 *
 * Every visual beat change is logged to `window.__egMetro` (scheduled vs shown, in
 * audio-clock seconds) so the sync can be measured in a browser.
 */

interface SyncSample {
  index: number;
  scheduled: number;
  shown: number;
}
declare global {
  interface Window {
    __egMetro?: SyncSample[];
  }
}

function logSync(sample: SyncSample) {
  const log = (window.__egMetro ??= []);
  log.push(sample);
  if (log.length > 400) log.shift();
}

/** Tempo (40–208) to the sliding weight's height on the rod: slow = high, like a real one. */
function weightY(bpm: number) {
  const t = (Math.min(208, Math.max(40, bpm)) - 40) / 168;
  return r2(34 + t * 52);
}

const PIVOT = { x: 60, y: 128 };
const SWING = 24; // degrees each side

/**
 * The drawn object: a pyramid pendulum metronome in dark lacquer with a brass rod,
 * a sliding weight set by tempo, and four beat lights in the plinth (beat 1 in the
 * guitar's accent, larger). `variant="icon"` is the same silhouette at button size.
 */
export function Pendulum({
  clock,
  running,
  bpm,
  beatsPerBar = 4,
  variant = "object",
  className,
}: {
  clock: RefObject<BeatClock | null>;
  running: boolean;
  bpm: number;
  beatsPerBar?: number;
  variant?: "object" | "icon";
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const id = useId().replace(/:/g, "");
  const rod = useRef<SVGGElement>(null);
  const leds = useRef<(SVGCircleElement | null)[]>([]);
  const glow = useRef<SVGCircleElement>(null);
  const icon = variant === "icon";

  useEffect(() => {
    const setRod = (deg: number) => rod.current?.setAttribute("transform", `rotate(${r2(deg)} ${PIVOT.x} ${PIVOT.y})`);
    const light = (beatInBar: number, k: number) => {
      // k: 1 at the beat, falling to 0 over the beat.
      leds.current.forEach((el, i) => {
        if (!el) return;
        // The icon has one light: it flashes every beat, fully on beat 1.
        const on = icon ? beatInBar >= 0 : i === beatInBar;
        const peak = icon && beatInBar > 0 ? 0.6 : 1;
        el.style.opacity = on ? String(0.22 + (peak - 0.22) * k) : "0.22";
      });
      if (glow.current) glow.current.style.opacity = String(beatInBar === 0 ? k : k * 0.55);
    };
    if (!running) {
      setRod(0);
      light(-1, 0);
      return;
    }
    let raf = 0;
    let last: ScheduledBeat | null = null;
    const frame = () => {
      const now = audibleNow();
      const b = clock.current?.current(now) ?? null;
      if (b) {
        if (b !== last) {
          last = b;
          logSync({ index: b.index, scheduled: b.time, shown: now });
        }
        const frac = Math.min(1, Math.max(0, (now - b.time) / b.secondsPerBeat));
        // Turnaround on the beat: the rod sits at full swing when the click sounds.
        setRod(reduced ? 0 : SWING * Math.cos(Math.PI * (b.index + frac)));
        const k = reduced ? (frac < 0.35 ? 1 : 0) : Math.pow(1 - frac, 2.2);
        light(b.index % beatsPerBar, k);
      } else {
        setRod(reduced ? 0 : SWING);
        light(-1, 0);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running, clock, reduced, beatsPerBar, icon]);

  const wy = weightY(bpm);
  const ledXs = Array.from({ length: beatsPerBar }, (_, i) => r2(60 + (i - (beatsPerBar - 1) / 2) * 15));

  return (
    <svg aria-hidden viewBox={icon ? "14 4 92 156" : "0 0 120 164"} className={cn("block", className)}>
      <defs>
        <linearGradient id={`${id}-lac`} x1="0" x2="1">
          <stop offset="0" stopColor="#2a2430" />
          <stop offset="0.5" stopColor="#17141b" />
          <stop offset="1" stopColor="#0c0b0e" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1f1b23" />
          <stop offset="1" stopColor="#100e12" />
        </linearGradient>
        <linearGradient id={`${id}-brass`} x1="0" x2="1">
          <stop offset="0" stopColor="#f7dfa0" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#7a5c1c" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="var(--g-accent)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--g-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* plinth shadow */}
      {!icon && <ellipse cx="60" cy="160" rx="52" ry="3.5" fill="#000" opacity="0.6" />}
      {/* body: lacquered pyramid with a lit left bevel */}
      <path d="M44 8 L76 8 L106 146 L14 146 Z" fill={`url(#${id}-lac)`} stroke="rgba(255,255,255,0.09)" strokeLinejoin="round" />
      <path d="M44 8 L50 8 L24 146 L14 146 Z" fill="rgba(255,255,255,0.05)" />
      {/* warm rim light down the right edge, from the room's amp glow */}
      <path d="M76 8 L106 146" stroke="var(--g-accent)" strokeOpacity="0.35" strokeWidth="1.2" fill="none" />
      {/* brass cap */}
      <rect x="42" y="5" width="36" height="5" rx="2" fill={`url(#${id}-brass)`} opacity="0.9" />
      {/* face recess */}
      <path d="M49 18 L71 18 L92 132 L28 132 Z" fill={`url(#${id}-face)`} stroke="rgba(0,0,0,0.6)" />
      {/* tempo scale */}
      {!icon &&
        Array.from({ length: 11 }, (_, i) => {
          const y = 30 + i * 5.6;
          const half = 4 + i * 0.55;
          return <line key={i} x1={r2(60 - half)} x2={r2(60 + half)} y1={r2(y)} y2={r2(y)} stroke="#efe6d2" strokeOpacity={i % 5 === 0 ? 0.32 : 0.14} strokeWidth="0.8" />;
        })}
      {/* beat-1 glow behind the pivot */}
      <circle ref={glow} cx={PIVOT.x} cy={PIVOT.y - 10} r={icon ? 44 : 34} fill={`url(#${id}-glow)`} style={{ opacity: 0 }} />

      {/* rod + weight */}
      <g ref={rod}>
        {/* a rect, not a line: a zero-width line can't carry a bounding-box gradient */}
        <rect x={PIVOT.x - (icon ? 2.5 : 1.3)} y={icon ? 20 : 16} width={icon ? 5 : 2.6} height={PIVOT.y - (icon ? 20 : 16)} rx={icon ? 2.5 : 1.3} fill={`url(#${id}-brass)`} />
        <path
          d={icon ? `M50 ${wy - 9} L70 ${wy - 9} L66 ${wy + 9} L54 ${wy + 9} Z` : `M53 ${wy - 6} L67 ${wy - 6} L64.5 ${wy + 6} L55.5 ${wy + 6} Z`}
          fill={`url(#${id}-brass)`}
          stroke="rgba(0,0,0,0.45)"
          strokeWidth="0.6"
        />
      </g>
      <circle cx={PIVOT.x} cy={PIVOT.y} r={icon ? 6 : 3.6} fill="#0b0a0d" stroke={`url(#${id}-brass)`} strokeWidth="1.4" />

      {/* plinth with the beat lights */}
      <rect x="10" y="140" width="100" height={icon ? 18 : 16} rx="3" fill="#0e0c10" stroke="rgba(255,255,255,0.08)" />
      {icon ? (
        <circle
          ref={(el) => {
            leds.current[0] = el;
          }}
          cx="60"
          cy="149"
          r="5"
          fill="var(--g-accent)"
          style={{ opacity: 0.22 }}
        />
      ) : (
        ledXs.map((x, i) => (
          <circle
            key={i}
            ref={(el) => {
              leds.current[i] = el;
            }}
            cx={x}
            cy="148"
            r={i === 0 ? 3.6 : 2.6}
            fill={i === 0 ? "var(--g-accent)" : "#f3eee6"}
            style={{ opacity: 0.22 }}
          />
        ))
      )}
    </svg>
  );
}

/** A metronome that owns its clock: click on every beat, accent on beat 1. */
export function useMetronome(bpm: number, beatsPerBar = 4) {
  const clock = useRef<BeatClock | null>(null);
  const bpmRef = useRef(bpm);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    bpmRef.current = bpm;
  });
  useEffect(() => () => clock.current?.stop(), []);

  const stop = useCallback(() => {
    clock.current?.stop();
    setPlaying(false);
  }, []);
  const start = useCallback(() => {
    clock.current ??= new BeatClock(
      () => bpmRef.current,
      (b) => click(b.time, b.index % beatsPerBar === 0),
    );
    if (clock.current.start()) setPlaying(true);
  }, [beatsPerBar]);
  const toggle = useCallback(() => (clock.current?.running ? stop() : start()), [start, stop]);
  return { clock, playing, start, stop, toggle };
}

/** The full object with its own play button: onboarding and demo pages. */
export function Metronome({ bpm = 60, className, size = 180, compactLabel = false }: { bpm?: number; className?: string; size?: number; compactLabel?: boolean }) {
  const m = useMetronome(bpm);
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <button
        type="button"
        onClick={m.toggle}
        aria-pressed={m.playing}
        aria-label={m.playing ? `Stop metronome, ${bpm} BPM` : `Start metronome, ${bpm} BPM`}
        className="group relative rounded-[18px] p-1 transition-transform active:scale-[0.98]"
        style={{ width: size * (120 / 164) + 8 }}
      >
        <Pendulum clock={m.clock} running={m.playing} bpm={bpm} className="w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.6)]" />
      </button>
      <p className="flex items-baseline gap-1.5">
        <span className="t-mono text-[20px] font-semibold">{bpm}</span>
        <span className="text-[13px] text-(--c-muted)">BPM{compactLabel ? "" : ` · ${m.playing ? "tap to stop" : "tap to start"}`}</span>
      </p>
    </div>
  );
}
