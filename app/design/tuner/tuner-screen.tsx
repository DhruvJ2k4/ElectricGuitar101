"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownIcon, ArrowUpIcon, CircleCheckIcon, RotateCcwIcon, Volume2Icon } from "lucide-react";
import { audioUnlocked, chime, pluck, STANDARD_TUNING } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { r2 } from "../_lib/music";
import { cn } from "@/lib/utils";

type Mode = "needle" | "strobe";
const IN_TUNE = 3; // cents

/**
 * Tuner concept. With no mic wired up yet, it simulates a string being tuned:
 * the pitch drifts and settles toward the note, like a learner turning the peg.
 */
export function TunerScreen() {
  const [mode, setMode] = useState<Mode>("needle");
  const [stringIdx, setStringIdx] = useState(0);
  const [inTune, setInTune] = useState(false);
  const [direction, setDirection] = useState<"flat" | "sharp" | "ok">("flat");
  const [run, setRun] = useState(0);
  const reduced = usePrefersReducedMotion();

  const needleRef = useRef<SVGGElement>(null);
  const centsRef = useRef<HTMLSpanElement>(null);
  const hzRef = useRef<HTMLSpanElement>(null);
  const ringsRef = useRef<(SVGGElement | null)[]>([]);
  const target = STANDARD_TUNING[stringIdx];

  const restart = useCallback(() => {
    setInTune(false);
    setRun((r) => r + 1);
  }, []);

  useEffect(() => {
    // Each run starts somewhere off pitch and converges, with a little wobble.
    const seed = (stringIdx * 7 + run * 13) % 10;
    const c0 = (seed % 2 ? 1 : -1) * (18 + seed * 3);
    const start = performance.now();
    let raf = 0;
    let settledFor = 0;
    let last = start;
    let locked = false;
    const angles = [0, 0, 0];
    const loop = (now: number) => {
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let cents = c0 * Math.exp(-t / 1.6) * Math.cos(t * 1.9) + Math.sin(t * 9.1) * 1.2 * Math.exp(-t / 3);
      if (locked) cents = Math.sin(t * 3) * 0.6;
      const display = Math.round(cents);
      const deg = Math.max(-50, Math.min(50, cents)) * 1.2;
      if (needleRef.current) needleRef.current.style.transform = `rotate(${deg}deg)`;
      if (centsRef.current) centsRef.current.textContent = `${display > 0 ? "+" : display < 0 ? "−" : ""}${Math.abs(display)}`;
      if (hzRef.current) hzRef.current.textContent = (target.freq * Math.pow(2, cents / 1200)).toFixed(2);
      // Strobe: bands drift at a speed proportional to the error; still when in tune.
      if (!reduced) {
        ringsRef.current.forEach((g, i) => {
          if (!g) return;
          const period = [48, 32, 20][i];
          angles[i] = (angles[i] + cents * (i + 1) * 1.6 * dt) % period;
          g.setAttribute("transform", `translate(${angles[i].toFixed(2)} 0)`);
        });
      }
      const dir = Math.abs(cents) < IN_TUNE ? "ok" : cents < 0 ? "flat" : "sharp";
      setDirection((d) => (d === dir ? d : dir));
      if (Math.abs(cents) < IN_TUNE) settledFor += dt;
      else settledFor = 0;
      if (!locked && settledFor > 1.1) {
        locked = true;
        setInTune(true);
        if (audioUnlocked()) chime();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [stringIdx, run, target.freq, reduced]);

  const ticks = Array.from({ length: 21 }, (_, i) => -50 + i * 5);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-12 sm:px-6 lg:px-10 lg:pt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="t-display text-[48px] sm:text-[72px]">Tuner</h1>
          <p className="mt-1 inline-flex items-center gap-2 rounded-full border border-(--c-rule-strong) px-3 py-1 text-[13px] text-(--c-muted)">
            Demo: no mic yet. The pitch is simulated.
          </p>
        </div>
        <div role="radiogroup" aria-label="Tuner mode" className="flex rounded-full border border-(--c-rule-strong) p-1">
          {(["needle", "strobe"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  setMode(m === "needle" ? "strobe" : "needle");
                }
              }}
              tabIndex={mode === m ? 0 : -1}
              className={cn(
                "min-h-11 rounded-full px-5 text-[15px] font-semibold capitalize transition-colors",
                mode === m ? "bg-(--c-text) text-(--c-ink)" : "text-(--c-muted) hover:text-(--c-text)",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        {/* The gauge: hero of this screen */}
        <section
          aria-label={`${mode === "needle" ? "Needle" : "Strobe"} tuner, string ${6 - stringIdx}, ${target.name}${target.octave}`}
          className={cn(
            "panel relative isolate overflow-hidden px-4 pt-6 pb-6 transition-colors duration-500 sm:px-8",
            inTune && "border-(--c-good)/40",
          )}
        >
          <div
            aria-hidden
            className="absolute inset-0 -z-10 transition-opacity duration-700"
            style={{
              background: inTune
                ? "radial-gradient(60% 55% at 50% 60%, rgba(91,227,140,0.18), transparent 70%)"
                : "radial-gradient(60% 55% at 50% 60%, color-mix(in oklab, var(--g-accent) 14%, transparent), transparent 70%)",
            }}
          />

          <div className="mx-auto max-w-[640px]">
            {mode === "needle" ? (
              <svg viewBox="0 0 400 230" className="w-full overflow-visible" aria-hidden>
                <defs>
                  <linearGradient id="tn-needle" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor={inTune ? "#5BE38C" : "var(--g-accent)"} />
                    <stop offset="1" stopColor="#f3eee6" />
                  </linearGradient>
                </defs>
                {/* in-tune zone */}
                <path
                  d={`M ${r2(200 + Math.sin((-IN_TUNE * 1.2 * Math.PI) / 180) * 170)} ${r2(210 - Math.cos((-IN_TUNE * 1.2 * Math.PI) / 180) * 170)} A 170 170 0 0 1 ${r2(200 + Math.sin((IN_TUNE * 1.2 * Math.PI) / 180) * 170)} ${r2(210 - Math.cos((IN_TUNE * 1.2 * Math.PI) / 180) * 170)}`}
                  stroke="#5BE38C"
                  strokeWidth="14"
                  fill="none"
                  opacity={inTune ? 1 : 0.45}
                />
                {ticks.map((c) => {
                  const a = (c * 1.2 * Math.PI) / 180;
                  const major = c % 25 === 0;
                  const r1 = major ? 150 : 158;
                  return (
                    <g key={c}>
                      <line
                        x1={r2(200 + Math.sin(a) * r1)}
                        y1={r2(210 - Math.cos(a) * r1)}
                        x2={r2(200 + Math.sin(a) * 176)}
                        y2={r2(210 - Math.cos(a) * 176)}
                        stroke={c === 0 ? "#f3eee6" : "#6f6a76"}
                        strokeWidth={major ? 2.4 : 1.4}
                      />
                      {major && (
                        <text
                          x={r2(200 + Math.sin(a) * 194)}
                          y={r2(214 - Math.cos(a) * 194)}
                          textAnchor="middle"
                          className="t-mono"
                          fontSize="15"
                          fill="var(--c-muted)"
                        >
                          {c > 0 ? `+${c}` : c}
                        </text>
                      )}
                    </g>
                  );
                })}
                <g ref={needleRef} style={{ transformOrigin: "200px 210px", transform: "rotate(-30deg)" }}>
                  <line x1="200" y1="210" x2="200" y2="44" stroke={inTune ? "#5BE38C" : "var(--g-accent)"} strokeWidth="10" opacity="0.22" strokeLinecap="round" />
                  <path d="M198 210 L200 40 L202 210 Z" fill="url(#tn-needle)" />
                </g>
                <circle cx="200" cy="210" r="12" fill="#1b1820" stroke="#4a4650" strokeWidth="2" />
                <circle cx="200" cy="210" r="4" fill={inTune ? "#5BE38C" : "var(--g-accent)"} />
              </svg>
            ) : (
              <svg viewBox="0 0 400 230" className="w-full" aria-hidden>
                <defs>
                  <mask id="tn-window">
                    <rect width="400" height="230" fill="black" />
                    <rect x="20" y="20" width="360" height="190" rx="24" fill="white" />
                  </mask>
                </defs>
                <g mask="url(#tn-window)">
                  {[0, 1, 2].map((i) => {
                    const seg = [24, 16, 10][i];
                    const y = 34 + i * 60;
                    return (
                      <g
                        key={i}
                        ref={(el) => {
                          ringsRef.current[i] = el;
                        }}
                      >
                        {Array.from({ length: Math.ceil(420 / (seg * 2)) + 2 }, (_, k) => (
                          <rect
                            key={k}
                            x={k * seg * 2 - seg * 2}
                            y={y}
                            width={seg}
                            height={44}
                            rx={2}
                            fill={inTune ? "#5BE38C" : i === 1 ? "var(--g-accent)" : "#f3eee6"}
                            opacity={inTune ? 0.95 : 0.9 - i * 0.18}
                          />
                        ))}
                      </g>
                    );
                  })}
                </g>
                <rect x="20" y="20" width="360" height="190" rx="24" fill="none" stroke="#3a3640" strokeWidth="2" />
                <line x1="200" y1="14" x2="200" y2="216" stroke="#f3eee6" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="3 5" />
              </svg>
            )}

            {/* Readout */}
            <div className="mt-2 flex items-end justify-center gap-6 sm:gap-10">
              <div className="flex flex-col items-center">
                <span className="t-display text-[96px] leading-[0.8] sm:text-[128px]">
                  {target.name}
                  <span className="t-mono align-baseline text-[28px] text-(--c-muted)">{target.octave}</span>
                </span>
              </div>
              <div className="flex flex-col gap-1 pb-2">
                <span className="t-mono text-[34px] leading-none font-semibold">
                  <span ref={centsRef}>0</span>
                  <span className="ml-1 text-[15px] font-normal text-(--c-muted)">cents</span>
                </span>
                <span className="t-mono text-[14px] text-(--c-muted)">
                  <span ref={hzRef}>{target.freq.toFixed(2)}</span> Hz, target {target.freq.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex min-h-14 items-center justify-center" role="status" aria-live="polite">
              {inTune ? (
                <motion.p
                  initial={{ opacity: 0, scale: reduced ? 1 : 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 rounded-full border border-(--c-good)/60 bg-(--c-good)/10 px-5 py-2.5 text-[18px] font-semibold"
                >
                  <CircleCheckIcon aria-hidden className="size-6 text-(--c-good)" />
                  In tune
                </motion.p>
              ) : (
                <p className="flex items-center gap-2 text-[17px] text-(--c-text)">
                  {direction === "flat" ? (
                    <>
                      <ArrowUpIcon aria-hidden className="size-5 text-(--g-accent)" /> Flat: tighten the peg slowly
                    </>
                  ) : direction === "sharp" ? (
                    <>
                      <ArrowDownIcon aria-hidden className="size-5 text-(--g-accent)" /> Sharp: loosen a little
                    </>
                  ) : (
                    <>Nearly there, hold it</>
                  )}
                </p>
              )}
            </div>
            {mode === "strobe" && (
              <p className="mt-1 text-center text-[13px] text-(--c-muted)">
                Bands drift right when sharp, left when flat, and stand still in tune. Strobe shows a cent or two that a needle hides.
              </p>
            )}
          </div>
        </section>

        {/* Strings + actions */}
        <aside className="flex flex-col gap-5">
          <section aria-labelledby="strings-title" className="panel p-5">
            <div className="flex items-baseline justify-between">
              <h2 id="strings-title" className="t-head text-[20px]">
                String
              </h2>
              <span className="text-[13px] text-(--c-muted)">Standard E</span>
            </div>
            <div role="radiogroup" aria-labelledby="strings-title" className="mt-4 grid grid-cols-6 gap-1.5">
              {STANDARD_TUNING.map((s, i) => {
                const on = i === stringIdx;
                return (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`String ${6 - i}, ${s.name}${s.octave}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => {
                      setStringIdx(i);
                      restart();
                      pluck(s.freq, { gain: 0.5 });
                    }}
                    onKeyDown={(e) => {
                      const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                      if (!d) return;
                      e.preventDefault();
                      const n = (i + d + 6) % 6;
                      setStringIdx(n);
                      restart();
                      (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
                    }}
                    className={cn(
                      "flex min-h-16 flex-col items-center justify-center rounded-xl border transition-colors",
                      on ? "border-(--g-accent) bg-(--g-accent)/12" : "border-(--c-rule-strong) hover:border-(--c-muted)",
                    )}
                  >
                    <span className="t-head text-[22px]">{s.name}</span>
                    <span className="t-mono text-[11px] text-(--c-muted)">{6 - i}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button type="button" className="btn btn-quiet w-full" onClick={() => pluck(target.freq, { gain: 0.6, seconds: 3 })}>
                <Volume2Icon aria-hidden className="size-4" />
                Play reference {target.name}
                {target.octave}
              </button>
              <button type="button" className="btn btn-quiet w-full" onClick={restart}>
                <RotateCcwIcon aria-hidden className="size-4" />
                Pluck again (restart demo)
              </button>
            </div>
          </section>
          <section className="px-1 text-[14px] leading-relaxed text-(--c-muted)">
            <h2 className="mb-1 text-[15px] font-semibold text-(--c-text)">Tuning tips</h2>
            <p>Tune up to the note, not down to it: if you go sharp, drop below and come back up. The string holds pitch better that way.</p>
            <p className="mt-2">Drop D and other tunings come later in the course.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
