"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon, EarIcon, MicIcon, Volume2Icon } from "lucide-react";
import { audioUnlocked, chime, pluck, STANDARD_TUNING, uiTick } from "../_lib/audio";
import { centsOff, micState, onMicState, startListening, subscribe } from "../_lib/listen";
import type { GuitarType } from "../_theme/guitars";
import { useBase } from "../_lib/base";
import { cn } from "@/lib/utils";

/**
 * Headstock tuner (v8). One component for the lesson warm-up and the Tuner screen.
 *
 * - The learner's own headstock: 6-in-line for S, T and superstrat; 3+3 for LP.
 *   The peg to turn glows and gets a curved arrow plus a word (Tighten / Loosen):
 *   a direction is never colour-only.
 * - One big number (cents) under a needle; strobe is an advanced switch on the
 *   Tuner screen only.
 * - The string is found automatically from what you pluck. Each string gets a tick
 *   once it holds in tune for a moment; all six = `onAllTuned`.
 * - Starts silent: nothing on the meter until the mic is on and hears a string.
 * - Sources: mic (real, on device), demo (simulated turning, /design preview only)
 *   and by ear (the no-mic path: hear the reference, say when it matches).
 */

export type TunerSource = "off" | "mic" | "demo" | "ear";
const IN_TUNE = 4; // cents
const HOLD_S = 0.7;
/** Strings low to high: index 0 = low E (string 6). */
const NAMES = STANDARD_TUNING.map((t, i) => (i === 5 ? "e" : t.name));

export function HeadstockTuner({
  guitar,
  variant,
  reduced,
  onAllTuned,
  strobe = false,
}: {
  guitar: GuitarType;
  variant: "inline" | "full";
  reduced: boolean;
  onAllTuned?: () => void;
  strobe?: boolean;
}) {
  const preview = useBase() === "/design";
  const [source, setSource] = useState<TunerSource>(() => (micState() === "on" ? "mic" : preview ? "demo" : "off"));
  const [active, setActive] = useState(0);
  const [tuned, setTuned] = useState<boolean[]>(() => Array(6).fill(false));
  const [cents, setCents] = useState<number | null>(null);
  const [mic, setMic] = useState(micState());
  const needle = useRef<SVGGElement>(null);
  const strobeRef = useRef<SVGGElement>(null);
  const centsEl = useRef<HTMLSpanElement>(null);
  const tunedRef = useRef(tuned);
  const activeRef = useRef(active);
  const allDone = tuned.every(Boolean);

  useEffect(() => onMicState(setMic), []);
  useEffect(() => {
    tunedRef.current = tuned;
    activeRef.current = active;
  });

  const markTuned = useCallback((i: number) => {
    if (tunedRef.current[i]) return;
    const next = tunedRef.current.slice();
    next[i] = true;
    tunedRef.current = next;
    setTuned(next);
    if (audioUnlocked()) chime();
    const following = next.findIndex((t, k) => !t && k > i);
    const any = next.findIndex((t) => !t);
    if (any !== -1) setActive(following !== -1 ? following : any);
  }, []);

  useEffect(() => {
    if (allDone) onAllTuned?.();
  }, [allDone, onAllTuned]);

  // Needle and strobe are moved imperatively: no re-render per frame.
  const show = useCallback(
    (c: number | null) => {
      const deg = c === null ? 0 : Math.max(-50, Math.min(50, c)) * 1.1;
      if (needle.current) {
        needle.current.style.transform = `rotate(${deg}deg)`;
        needle.current.style.opacity = c === null ? "0.35" : "1";
      }
      if (centsEl.current) {
        const r = c === null ? null : Math.round(c);
        centsEl.current.textContent = r === null ? "–" : `${r > 0 ? "+" : r < 0 ? "−" : ""}${Math.abs(r)}`;
      }
    },
    [],
  );

  // Strobe drift: speed follows the error, still when in tune.
  const strobeOffset = useRef(0);
  const driftStrobe = useCallback(
    (c: number | null, dt: number) => {
      if (!strobeRef.current || reduced) return;
      strobeOffset.current = (strobeOffset.current + (c ?? 0) * 2.2 * dt) % 40;
      strobeRef.current.setAttribute("transform", `translate(${strobeOffset.current.toFixed(2)} 0)`);
    },
    [reduced],
  );

  // Mic: find the nearest string, smooth, and hold to tick.
  useEffect(() => {
    if (source !== "mic") return;
    let smooth: number | null = null;
    let held = 0;
    let last = performance.now();
    let silentFor = 0;
    let shownBucket = "";
    return subscribe({
      onPitch(f) {
        const now = performance.now();
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        if (!f.freq) {
          silentFor += dt;
          if (silentFor > 0.5) {
            smooth = null;
            held = 0;
            show(null);
            if (shownBucket !== "none") {
              shownBucket = "none";
              setCents(null);
            }
          }
          driftStrobe(null, dt);
          return;
        }
        silentFor = 0;
        let best = 0;
        let bestAbs = Infinity;
        STANDARD_TUNING.forEach((t, i) => {
          const c = Math.abs(1200 * Math.log2(f.freq! / t.freq));
          if (c < bestAbs) {
            bestAbs = c;
            best = i;
          }
        });
        if (bestAbs > 500) return;
        if (best !== activeRef.current) {
          setActive(best);
          smooth = null;
        }
        const c = centsOff(f.freq, STANDARD_TUNING[best].freq);
        smooth = smooth === null ? c : smooth * 0.7 + c * 0.3;
        show(smooth);
        driftStrobe(smooth, dt);
        const bucket = Math.abs(smooth) < IN_TUNE ? "ok" : smooth < 0 ? "flat" : "sharp";
        if (bucket !== shownBucket) {
          shownBucket = bucket;
          setCents(smooth);
        }
        held = Math.abs(smooth) < IN_TUNE ? held + dt : 0;
        if (held > HOLD_S) markTuned(best);
      },
    });
  }, [source, show, driftStrobe, markTuned]);

  // Demo: a string being turned toward the note, then the next string.
  useEffect(() => {
    if (source !== "demo" || allDone) return;
    const i = active;
    const c0 = (i % 2 ? 1 : -1) * (22 + ((i * 7) % 5) * 4);
    const start = performance.now();
    let last = start;
    let held = 0;
    let raf = 0;
    let bucket = "";
    const loop = (now: number) => {
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // A learner turning: a few small overshoots, settling in about 3 s.
      const c = c0 * Math.exp(-t / 1.1) * Math.cos(t * 2.2) + Math.sin(t * 9) * 0.8 * Math.exp(-t / 2);
      show(c);
      driftStrobe(c, dt);
      const b = Math.abs(c) < IN_TUNE ? "ok" : c < 0 ? "flat" : "sharp";
      if (b !== bucket) {
        bucket = b;
        setCents(c);
      }
      held = Math.abs(c) < IN_TUNE ? held + dt : 0;
      if (held > HOLD_S) {
        markTuned(i);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    // A pluck to start each string, like the learner does (only if sound is unlocked).
    if (audioUnlocked()) pluck(STANDARD_TUNING[i].freq * Math.pow(2, c0 / 1200), { gain: 0.35 });
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [source, active, allDone, show, driftStrobe, markTuned]);

  /** By ear: the needle has nothing to show. */
  const byEar = () => {
    uiTick();
    show(null);
    setCents(null);
    setSource("ear");
  };

  const useMic = async () => {
    uiTick();
    if (await startListening()) setSource("mic");
  };

  const reference = (i: number) => {
    setActive(i);
    pluck(STANDARD_TUNING[i].freq, { gain: 0.6 });
  };

  const dir = cents === null ? null : Math.abs(cents) < IN_TUNE ? "ok" : cents < 0 ? "flat" : "sharp";
  const target = STANDARD_TUNING[active];
  const label = allDone
    ? "All six in tune"
    : source === "off"
      ? "Turn on your mic, then pluck a string"
    : source === "ear"
      ? `Play your ${NAMES[active]} with the reference`
      : dir === null
        ? `Pluck the ${NAMES[active] === "e" ? "thin e" : NAMES[active]} string`
        : dir === "ok"
          ? "In tune. Hold it…"
          : dir === "flat"
            ? "Tighten a little"
            : "Loosen a little";

  const full = variant === "full";

  return (
    <div className={cn("mx-auto grid w-full items-center gap-x-4 gap-y-3", full ? "max-w-[1000px] grid-cols-[112px_minmax(0,1fr)] sm:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-x-12" : "max-w-[860px] grid-cols-[96px_minmax(0,1fr)] sm:grid-cols-[190px_minmax(0,1fr)] sm:gap-x-10")}>
      <Headstock guitar={guitar} active={allDone ? -1 : active} tuned={tuned} dir={dir} onPeg={reference} className="w-full" />

      <div className="flex min-w-0 flex-col items-center gap-1 sm:gap-2">
        <div className={cn("relative w-full", full ? "max-w-[520px]" : "max-w-[400px]")} aria-hidden>
          {strobe ? (
            <svg viewBox="0 0 400 120" className="w-full">
              <defs>
                <mask id="hs-strobe">
                  <rect width="400" height="120" rx="20" fill="white" />
                </mask>
              </defs>
              <rect width="400" height="120" rx="20" fill="#0f0d12" stroke="#2a272f" />
              <g mask="url(#hs-strobe)">
                <g ref={strobeRef}>
                  {Array.from({ length: 13 }, (_, k) => (
                    <rect key={k} x={k * 40 - 40} y={18} width={20} height={84} rx={3} fill={dir === "ok" ? "var(--c-good)" : "var(--g-accent)"} opacity={0.85} />
                  ))}
                </g>
              </g>
              <line x1="200" x2="200" y1="8" y2="112" stroke="#f3eee6" strokeWidth="2" />
            </svg>
          ) : (
            <Meter needleRef={needle} ok={dir === "ok"} />
          )}
        </div>

        <div className="flex items-end justify-center gap-3 sm:gap-4">
          <span className={cn("t-display leading-[0.8]", full ? "text-[64px] sm:text-[120px]" : "text-[56px] sm:text-[84px]", allDone && "text-(--c-good)")}>
            {allDone ? <CheckIcon aria-hidden className="size-[0.8em]" strokeWidth={3} /> : target.name}
            {!allDone && <sub className="t-mono align-baseline text-[0.24em] text-(--c-muted)">{target.octave}</sub>}
          </span>
          {!allDone && source !== "ear" && source !== "off" && (
            <span className="flex flex-col pb-1 sm:pb-2">
              <span ref={centsEl} className="t-mono text-[30px] leading-none font-semibold sm:text-[46px]">
                –
              </span>
              <span className="text-[12px] text-(--c-muted) sm:text-[13px]">cents</span>
            </span>
          )}
        </div>

        <p role="status" className={cn("flex min-h-7 items-center gap-1.5 text-center text-[16px] leading-tight font-semibold sm:text-[20px]", dir === "ok" || allDone ? "text-(--c-good)" : "text-(--c-text)")}>
          {(dir === "ok" || allDone) && <CheckIcon aria-hidden className="size-5 shrink-0" strokeWidth={3} />}
          {label}
        </p>
      </div>

      <div className="col-span-2 flex flex-col items-center gap-3">
        {/* String chips: tick when tuned; tap = hear the reference note */}
        <div role="group" aria-label="Strings, tap to hear the reference" className="flex gap-1.5">
          {STANDARD_TUNING.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => reference(i)}
              aria-label={`${NAMES[i]} string, ${t.name}${t.octave}${tuned[i] ? ", in tune" : ""}. Play reference`}
              className={cn(
                "relative flex h-12 w-11 flex-col items-center justify-center rounded-xl border text-[17px] font-bold transition-colors",
                tuned[i] ? "border-(--c-good)/60 bg-(--c-good)/10 text-(--c-good)" : i === active && !allDone ? "border-(--g-accent) bg-(--g-accent)/10" : "border-(--c-rule-strong) text-(--c-muted)",
              )}
            >
              {NAMES[i]}
              {tuned[i] && <CheckIcon aria-hidden className="absolute -top-1.5 -right-1.5 size-4 rounded-full bg-(--c-good) p-0.5 text-[#05230f]" strokeWidth={4} />}
            </button>
          ))}
        </div>

        {/* Source: mic or by ear (the no-mic path); demo in the preview */}
        {!allDone && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {source === "ear" ? (
              <>
                <button type="button" onClick={() => reference(active)} className="btn btn-quiet px-4">
                  <Volume2Icon aria-hidden className="size-4" />
                  Play {target.name}
                  {target.octave} again
                </button>
                <button type="button" onClick={() => (uiTick(), markTuned(active))} className="btn btn-primary px-5">
                  <CheckIcon aria-hidden className="size-4" strokeWidth={3} />
                  Sounds the same
                </button>
              </>
            ) : source !== "mic" ? (
              <>
                {source === "demo" && <span className="rounded-full border border-(--c-rule-strong) px-3 py-1 text-[12px] text-(--c-muted)">Demo: simulated pitch</span>}
                <button type="button" onClick={useMic} disabled={mic === "asking"} className={cn("btn px-4", source === "off" ? "btn-primary" : "btn-quiet")}>
                  <MicIcon aria-hidden className="size-4" />
                  {mic === "denied" ? "Mic blocked, try again" : mic === "asking" ? "Asking…" : "Use my mic"}
                </button>
              </>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-(--c-good)/40 px-3 py-1 text-[12px] text-(--c-good)">
                <MicIcon aria-hidden className="size-3.5" />
                Listening on this device
              </span>
            )}
            {source !== "ear" && (
              <button type="button" onClick={byEar} className="btn btn-quiet px-4">
                <EarIcon aria-hidden className="size-4" />
                Tune by ear
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Meter({ needleRef, ok }: { needleRef: React.Ref<SVGGElement>; ok: boolean }) {
  const cx = 200;
  const cy = 200;
  const R = 168;
  const pt = (c: number, r: number) => {
    const a = (c * 1.1 * Math.PI) / 180;
    return [cx + Math.sin(a) * r, cy - Math.cos(a) * r] as const;
  };
  const arc = (c0: number, c1: number, r: number) => {
    const [x0, y0] = pt(c0, r);
    const [x1, y1] = pt(c1, r);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  return (
    <svg viewBox="0 0 400 214" className="w-full overflow-visible">
      <defs>
        <linearGradient id="hs-needle" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={ok ? "#5BE38C" : "var(--g-accent)"} />
          <stop offset="1" stopColor="#f3eee6" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id="hs-zone" cx="0.5" cy="1" r="0.9">
          <stop offset="0" stopColor={ok ? "#5BE38C" : "var(--g-accent)"} stopOpacity={ok ? 0.28 : 0.12} />
          <stop offset="1" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={`${arc(-50, 50, R)} L${cx} ${cy} Z`} fill="url(#hs-zone)" />
      <path d={arc(-50, 50, R)} fill="none" stroke="#2a272f" strokeWidth="2" />
      {/* flat side and sharp side are labelled, so the meter never relies on colour */}
      <text x={pt(-46, R + 26)[0]} y={pt(-46, R + 26)[1]} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--c-muted)">
        ♭
      </text>
      <text x={pt(46, R + 26)[0]} y={pt(46, R + 26)[1]} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--c-muted)">
        ♯
      </text>
      <path d={arc(-IN_TUNE, IN_TUNE, R - 8)} fill="none" stroke="#5BE38C" strokeWidth="14" opacity={ok ? 1 : 0.4} />
      {Array.from({ length: 21 }, (_, i) => -50 + i * 5).map((c) => {
        const major = c % 25 === 0;
        const [x1, y1] = pt(c, major ? R - 26 : R - 16);
        const [x2, y2] = pt(c, R);
        return <line key={c} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={x2.toFixed(1)} y2={y2.toFixed(1)} stroke={c === 0 ? "#f3eee6" : "#5f5a66"} strokeWidth={major ? 2.6 : 1.4} />;
      })}
      <g ref={needleRef} style={{ transformOrigin: `${cx}px ${cy}px`, transform: "rotate(0deg)", opacity: 0.35, transition: "opacity .3s" }}>
        <line x1={cx} y1={cy} x2={cx} y2={cy - R + 6} stroke={ok ? "#5BE38C" : "var(--g-accent)"} strokeWidth="12" opacity="0.18" strokeLinecap="round" />
        <path d={`M${cx - 2.5} ${cy} L${cx} ${cy - R + 4} L${cx + 2.5} ${cy} Z`} fill="url(#hs-needle)" />
      </g>
      <circle cx={cx} cy={cy} r="11" fill="#1b1820" stroke="#4a4650" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="4" fill={ok ? "#5BE38C" : "var(--g-accent)"} />
    </svg>
  );
}

/**
 * The learner's headstock, face on, nut at the bottom. Strings fan from the nut to
 * their posts; each post has a button outside the headstock. Tapping a button plays
 * that string's reference note.
 */
function Headstock({
  guitar,
  active,
  tuned,
  dir,
  onPeg,
  className,
}: {
  guitar: GuitarType;
  active: number;
  tuned: boolean[];
  dir: "ok" | "flat" | "sharp" | null;
  onPeg: (i: number) => void;
  className?: string;
}) {
  const threeByThree = guitar === "lp-style";
  // Post positions (string index 0 = low E). 6-in-line: low E nearest the nut.
  // 3+3: low E and high e farthest from the nut, like an LP.
  const posts: [number, number][] = threeByThree
    ? [
        [56, 120],
        [53, 204],
        [50, 288],
        [144, 288],
        [141, 204],
        [138, 120],
      ]
    : [
        [58, 330],
        [58, 278],
        [58, 226],
        [58, 174],
        [58, 122],
        [58, 70],
      ];
  const buttonX = (i: number) => (threeByThree ? (i < 3 ? 12 : 182) : 12);
  const nutY = 392;
  const nutX = (i: number) => 80 + i * 8;
  const outline = threeByThree
    ? "M80 420 L80 392 C62 372 42 342 40 302 L32 92 C32 62 58 46 80 52 C92 56 98 46 100 40 C102 46 108 56 120 52 C142 46 168 62 168 92 L160 302 C158 342 138 372 120 392 L120 420 Z"
    : "M76 420 L76 392 C72 370 46 356 40 326 L36 96 C34 60 50 30 82 26 C110 22 130 34 150 50 C176 72 178 118 156 140 C140 156 130 190 128 240 C126 300 128 360 124 392 L124 420 Z";
  const wood = threeByThree ? ["#0d0b0e", "#2a2530", "#0d0b0e"] : ["#b97a35", "#e6b468", "#a86a2a"];

  return (
    <svg viewBox="-34 0 248 420" className={className} role="img" aria-label={`Headstock. ${active >= 0 ? `Turn the ${NAMES[active]} peg${dir === "flat" ? " to tighten" : dir === "sharp" ? " to loosen" : ""}.` : "All strings in tune."}`}>
      <defs>
        <linearGradient id="hs-wood" x1="0" x2="1">
          <stop offset="0" stopColor={wood[0]} />
          <stop offset="0.55" stopColor={wood[1]} />
          <stop offset="1" stopColor={wood[2]} />
        </linearGradient>
        <linearGradient id="hs-sheen" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hs-peg-glow">
          <stop offset="0" stopColor="var(--g-accent)" stopOpacity="0.8" />
          <stop offset="1" stopColor="var(--g-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={outline} fill="url(#hs-wood)" stroke="#1d130a" strokeWidth="2" />
      <path d={outline} fill="url(#hs-sheen)" />
      {/* nut */}
      <rect x={74} y={nutY} width={52} height={8} rx={2} fill="#ece4d4" />
      {/* strings: nut to post, low E thickest */}
      {posts.map(([px, py], i) => (
        <line key={"s" + i} x1={nutX(i)} y1={nutY} x2={px} y2={py} stroke={tuned[i] ? "#2f9e5a" : i === active ? "#ff7a1a" : threeByThree ? "#cfc8bd" : "#4a3a2a"} strokeWidth={2.2 - i * 0.28} strokeOpacity={i === active || tuned[i] ? 1 : 0.7} />
      ))}
      {posts.map(([px, py], i) => {
        const bx = buttonX(i);
        const on = i === active;
        // Tighten raises pitch. The arrow points the way the button turns to tighten on
        // that side of the headstock (left side: away from you, right side: mirrored).
        const leftSide = bx < 106;
        const tighten = dir === "flat";
        const loosen = dir === "sharp";
                return (
          <g key={"p" + i}>
            <line x1={px} y1={py} x2={bx} y2={py} stroke="#6b6670" strokeWidth={6} strokeLinecap="round" />
            <circle cx={px} cy={py} r={7} fill="#c9ced6" stroke="#1d130a" strokeWidth={1.5} />
            {on && <circle cx={bx} cy={py} r={34} fill="url(#hs-peg-glow)" className="motion-safe:animate-pulse" />}
            <g onClick={() => onPeg(i)} style={{ cursor: "pointer" }}>
              <ellipse cx={bx} cy={py} rx={13} ry={17} fill={on ? "var(--g-accent)" : "#d7dbe2"} stroke="#1d130a" strokeWidth={1.5} />
              <ellipse cx={bx} cy={py} rx={5} ry={12} fill="#000" opacity={0.12} />
              {tuned[i] && (
                <g>
                  <circle cx={bx} cy={py} r={10} fill="#5BE38C" />
                  <path d={`M${bx - 4.5} ${py} l3 3.5 l6 -7`} fill="none" stroke="#05230f" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
            {on && (tighten || loosen) && (() => {
              const side = leftSide ? -1 : 1;
              const ax = bx + side * 20;
              // Arc bulges outward; the arrowhead end flips between tighten and loosen.
              const up = tighten;
              const [y0, y1] = up ? [py + 16, py - 16] : [py - 16, py + 16];
              const sw = (side === -1) === up ? 1 : 0;
              return <path d={`M${ax} ${y0} A20 20 0 0 ${sw} ${ax} ${y1}`} fill="none" stroke="var(--c-text)" strokeWidth={3} strokeLinecap="round" markerEnd="url(#hs-arrow)" />;
            })()}
          </g>
        );
      })}
      <defs>
        <marker id="hs-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--c-text)" />
        </marker>
      </defs>
    </svg>
  );
}
