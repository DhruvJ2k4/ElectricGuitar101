"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { PlayIcon } from "lucide-react";
import { GuitarSvg } from "../_components/guitar-svg";
import { Knob } from "../_components/knob";
import { tick } from "../_lib/audio";
import { applyRig, playThroughRig, type RigState } from "../_lib/rig-audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { GUITARS, GUITAR_ORDER, guitarVars, SAMPLE_GUITAR, type GuitarType } from "../_theme";
import { cn } from "@/lib/utils";

const DEFAULT: RigState = {
  guitarVol: 10,
  guitarTone: 7,
  pickup: 1,
  driveOn: false,
  drive: 5,
  driveTone: 6,
  driveLevel: 6,
  delayOn: false,
  delayTime: 4,
  delayRepeats: 3,
  delayMix: 3,
  gain: 6,
  bass: 5,
  mid: 6,
  treble: 5,
  reverb: 2,
  volume: 6,
};

const POSITIONS: Record<3 | 5, string[]> = {
  5: ["Neck", "Neck + middle", "Middle", "Middle + bridge", "Bridge"],
  3: ["Neck", "Both", "Bridge"],
};

function Cable({ flowing, vertical }: { flowing: boolean; vertical?: boolean }) {
  return (
    <svg aria-hidden viewBox={vertical ? "0 0 24 48" : "0 0 48 24"} className={vertical ? "mx-auto h-10 w-6" : "h-6 w-full"} preserveAspectRatio="none">
      <path d={vertical ? "M12 0 C2 16 22 32 12 48" : "M0 12 C16 2 32 22 48 12"} fill="none" stroke="#2a272f" strokeWidth="5" strokeLinecap="round" />
      <path
        d={vertical ? "M12 0 C2 16 22 32 12 48" : "M0 12 C16 2 32 22 48 12"}
        fill="none"
        stroke="var(--g-accent)"
        strokeWidth="2"
        strokeDasharray="4 8"
        strokeLinecap="round"
        style={{ opacity: flowing ? 1 : 0.25, animation: flowing ? "dz-cable 0.5s linear infinite" : undefined }}
      />
    </svg>
  );
}

function Footswitch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span
        aria-hidden
        className={cn(
          "size-3 rounded-full border border-black/60 transition-[background,box-shadow] duration-150",
          on ? "bg-[#ff3b30] shadow-[0_0_14px_3px_rgba(255,59,48,0.8)]" : "bg-[#3a1512]",
        )}
      />
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${label} pedal ${on ? "on" : "off"}`}
        onClick={() => {
          tick(0.25);
          onToggle();
        }}
        className="flex size-14 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#c9ced6_45%,#5d636b)] shadow-[0_4px_0_#1a181c,0_8px_16px_rgba(0,0,0,0.6)] transition-transform active:translate-y-[3px] active:shadow-[0_1px_0_#1a181c]"
      >
        <span className="size-9 rounded-full bg-[radial-gradient(circle_at_40%_35%,#f4f6f8,#9aa0a8)]" />
      </button>
      <span className="text-[12px] font-semibold text-white/80">{on ? "On" : "Off"}</span>
    </div>
  );
}

function Pedal({
  name,
  enamel,
  on,
  onToggle,
  knobs,
}: {
  name: string;
  enamel: string;
  on: boolean;
  onToggle: () => void;
  knobs: { label: string; value: number; set: (v: number) => void }[];
}) {
  return (
    <section
      aria-label={`${name} pedal`}
      className="relative flex flex-col items-center gap-3 rounded-[18px] px-2 pt-4 pb-4 sm:px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-6px_12px_rgba(0,0,0,0.35),0_18px_40px_-16px_rgba(0,0,0,0.9)]"
      style={{ background: `linear-gradient(170deg, color-mix(in oklab, ${enamel} 80%, white 12%), ${enamel} 40%, color-mix(in oklab, ${enamel} 70%, black))`, ["--knob-accent" as string]: "#f4efe6" }}
    >
      <div className="grid grid-cols-3 gap-0.5">
        {knobs.map((k) => (
          <div key={k.label} className="flex flex-col items-center">
            <Knob label={k.label} value={k.value} onChange={k.set} variant="pedal" size={46} hideLabel />
            <span className="mt-1 text-[11px] font-semibold text-white/90">{k.label}</span>
          </div>
        ))}
      </div>
      <p className="t-display text-[30px] text-white/95 [text-shadow:0_2px_0_rgba(0,0,0,0.3)]">{name}</p>
      <Footswitch on={on} onToggle={onToggle} label={name} />
    </section>
  );
}

export function RigScreen() {
  const [guitar, setGuitar] = useState<GuitarType>(SAMPLE_GUITAR);
  const [s, setS] = useState<RigState>(DEFAULT);
  const [posIdx, setPosIdx] = useState(4);
  const [flowing, setFlowing] = useState(false);
  const flowTimer = useRef(0);
  const reduced = usePrefersReducedMotion();
  const g = GUITARS[guitar];
  const positions = POSITIONS[g.selector];

  const set = <K extends keyof RigState>(k: K) => (v: RigState[K]) => setS((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    applyRig({ ...s, pickup: posIdx / (positions.length - 1) });
  }, [s, posIdx, positions.length]);

  const play = (what: "chord" | "note" | "riff") => {
    playThroughRig({ ...s, pickup: posIdx / (positions.length - 1) }, what);
    setFlowing(true);
    window.clearTimeout(flowTimer.current);
    flowTimer.current = window.setTimeout(() => setFlowing(false), what === "riff" ? 3200 : 2200);
  };

  const applySuggestion = () => {
    setS((p) => ({ ...p, gain: 2, guitarVol: 10, driveOn: false, delayOn: false, reverb: 1 }));
    setPosIdx(positions.length - 1);
    tick(0.2);
  };

  const pickGuitar = (id: GuitarType) => {
    setGuitar(id);
    const n = GUITARS[id].selector;
    setPosIdx(n - 1);
  };

  return (
    <div style={guitarVars(guitar)} className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-12 sm:px-6 lg:px-10 lg:pt-10">
      <style>{`@keyframes dz-cable { to { stroke-dashoffset: -12; } }`}</style>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="t-display text-[48px] sm:text-[72px]">Rig</h1>
          <p className="mt-1 max-w-[52ch] text-[16px] text-(--c-muted)">Your guitar, two pedals and your amp, wired the way they are on the floor. Every knob turns and you can hear it.</p>
        </div>
        <div role="radiogroup" aria-label="Guitar type" className="grid w-full grid-cols-2 gap-1 rounded-[22px] border border-(--c-rule-strong) p-1 sm:flex sm:w-auto sm:rounded-full">
          {GUITAR_ORDER.map((id) => {
            const gg = GUITARS[id];
            const on = id === guitar;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => pickGuitar(id)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  const i = (GUITAR_ORDER.indexOf(id) + d + 4) % 4;
                  pickGuitar(GUITAR_ORDER[i]);
                  (e.currentTarget.parentElement?.children[i] as HTMLElement | undefined)?.focus();
                }}
                className={cn("flex min-h-11 items-center gap-2 rounded-full px-3 text-[14px] transition-colors", on ? "bg-white/10 font-semibold text-(--c-text)" : "text-(--c-muted) hover:text-(--c-text)")}
              >
                <span
                  aria-hidden
                  className="size-4 rounded-full ring-1 ring-white/30"
                  style={{
                    background:
                      id === "superstrat"
                        ? `conic-gradient(${gg.accent} 0 50%, ${gg.accent2} 50% 100%)`
                        : `radial-gradient(circle at 50% 50%, ${gg.finishStops[0]}, ${gg.finishStops[2]} 80%, ${gg.finishStops[3]})`,
                  }}
                />
                {gg.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Guitar: the hero */}
      <section aria-labelledby="guitar-title" className="relative mt-6 lg:mt-8">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-full max-w-[900px] bg-[radial-gradient(50%_60%_at_60%_50%,color-mix(in_oklab,var(--g-accent)_22%,transparent),transparent_70%)]" />
        <h2 id="guitar-title" className="sr-only">
          Guitar
        </h2>
        <motion.div key={guitar} initial={reduced ? { opacity: 0 } : { opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          <GuitarSvg type={guitar} className="mx-auto max-w-[980px]" />
        </motion.div>
        <p className="mt-1 text-center text-[14px] text-(--c-muted)">
          {g.name}, {g.finish.toLowerCase()}, {g.pickups} pickups, {g.selector}-way switch
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <span id="pickup-label" className="text-[15px] font-semibold">
                Pickup selector
              </span>
              <span className="text-[14px] text-(--c-muted)">{positions[posIdx]}</span>
            </div>
            <div role="radiogroup" aria-labelledby="pickup-label" className="relative flex rounded-full border border-(--c-rule-strong) bg-black/40 p-1">
              {positions.map((p, i) => {
                const on = i === posIdx;
                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={p}
                    tabIndex={on ? 0 : -1}
                    onClick={() => {
                      setPosIdx(i);
                      tick(0.22);
                    }}
                    onKeyDown={(e) => {
                      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                      if (!d) return;
                      e.preventDefault();
                      const n = Math.max(0, Math.min(positions.length - 1, i + d));
                      setPosIdx(n);
                      tick(0.22);
                      (e.currentTarget.parentElement?.children[n + 1] as HTMLElement | undefined)?.focus();
                    }}
                    className="relative z-10 flex min-h-11 flex-1 items-center justify-center text-[12px] sm:text-[13px]"
                  >
                    <span className={cn("relative z-10 px-1 text-center leading-tight", on ? "font-semibold text-[#140a00]" : "text-(--c-muted)")}>
                      {g.selector === 5 ? i + 1 : p}
                    </span>
                    {on && (
                      <motion.span
                        layoutId="pickup-thumb"
                        className="absolute inset-0 rounded-full bg-(--g-accent)"
                        transition={{ type: "spring", stiffness: 600, damping: 32 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[13px] text-(--c-muted)">Neck is warm and round. Bridge is bright and tight, better for riffs on low strings.</p>
          </div>
          <div className="flex items-center justify-center gap-5">
            <Knob label="Volume" value={s.guitarVol} onChange={set("guitarVol")} variant="guitar" size={64} />
            <Knob label="Tone" value={s.guitarTone} onChange={set("guitarTone")} variant="guitar" size={64} />
            <div className="flex flex-col gap-2">
              <button type="button" onClick={() => play("chord")} className="btn btn-primary">
                <PlayIcon aria-hidden className="size-4 fill-current" />
                Strum E5
              </button>
              <button type="button" onClick={() => play("riff")} className="btn btn-quiet">
                Low E Stomp
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Signal chain */}
      <section aria-labelledby="chain-title" className="mt-10">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="chain-title" className="t-head text-[26px]">
            Signal chain
          </h2>
          <p className="text-[14px] text-(--c-muted)">Guitar, then drive, then delay, then the amp.</p>
        </div>
        <div className="grid items-center gap-0 lg:grid-cols-[200px_40px_200px_40px_minmax(0,1fr)]">
          <div className="grid grid-cols-2 gap-3 lg:contents">
          <Pedal
            name="Drive"
            enamel="#8E1B1B"
            on={s.driveOn}
            onToggle={() => setS((p) => ({ ...p, driveOn: !p.driveOn }))}
            knobs={[
              { label: "Drive", value: s.drive, set: set("drive") },
              { label: "Tone", value: s.driveTone, set: set("driveTone") },
              { label: "Level", value: s.driveLevel, set: set("driveLevel") },
            ]}
          />
          <div className="hidden lg:block">
            <Cable flowing={flowing} />
          </div>
          <Pedal
            name="Delay"
            enamel="#1F4F57"
            on={s.delayOn}
            onToggle={() => setS((p) => ({ ...p, delayOn: !p.delayOn }))}
            knobs={[
              { label: "Time", value: s.delayTime, set: set("delayTime") },
              { label: "Repeats", value: s.delayRepeats, set: set("delayRepeats") },
              { label: "Mix", value: s.delayMix, set: set("delayMix") },
            ]}
          />
          </div>
          <div className="lg:hidden">
            <Cable flowing={flowing} vertical />
          </div>
          <div className="hidden lg:block">
            <Cable flowing={flowing} />
          </div>

          {/* Amp */}
          <section aria-label="Amp" className="overflow-hidden rounded-[18px] border border-black/60 bg-[#17130f] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-between gap-3 border-b border-black/60 bg-[linear-gradient(180deg,#2b2620,#1a1612)] px-4 py-3">
              <span className="t-display text-[20px] text-[#efe4cf]">Practice amp</span>
              <span className="flex items-center gap-2 text-[12px] text-[#cfc3ab]">
                <span aria-hidden className="size-3.5 rounded-full bg-[radial-gradient(circle_at_40%_35%,#ffb3a8,#ff3b30_45%,#7a0f0a)] shadow-[0_0_14px_2px_rgba(255,59,48,0.7)]" />
                Power on
              </span>
            </div>
            <div className="grid grid-cols-3 gap-y-4 bg-[linear-gradient(180deg,#d9cfbb,#c7bca6)] px-3 py-4 sm:grid-cols-6 [--c-muted:#4a4236] [--c-text:#1a1612] [--knob-accent:#1a1612]">
              <Knob label="Gain" value={s.gain} onChange={set("gain")} size={60} />
              <Knob label="Bass" value={s.bass} onChange={set("bass")} size={60} />
              <Knob label="Middle" value={s.mid} onChange={set("mid")} size={60} />
              <Knob label="Treble" value={s.treble} onChange={set("treble")} size={60} />
              <Knob label="Reverb" value={s.reverb} onChange={set("reverb")} size={60} />
              <Knob label="Volume" value={s.volume} onChange={set("volume")} size={60} detents />
            </div>
            <div
              aria-hidden
              className="h-28 bg-[#1b1712] sm:h-36"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgba(212,190,150,0.16) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, rgba(212,190,150,0.12) 0 2px, transparent 2px 5px)",
              }}
            />
          </section>
        </div>
        <p className="mt-3 text-[13px] text-(--c-muted)">
          Drag a knob up or down, or grab its edge and turn it. Mouse wheel and arrow keys work too. The amp volume clicks in steps.
        </p>
      </section>

      {/* Lesson suggestion */}
      <section aria-labelledby="suggest-title" className="panel mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="suggest-title" className="t-head text-[20px]">
            Lesson L1-01 suggests
          </h2>
          <p className="mt-1 text-[15px] text-(--c-muted)">Gain low and clean, pedals off, bridge pickup, guitar volume on 10. Clean makes buzz easy to hear, so you can fix it.</p>
        </div>
        <button type="button" onClick={applySuggestion} className="btn btn-quiet shrink-0">
          Set it for me
        </button>
      </section>
    </div>
  );
}
