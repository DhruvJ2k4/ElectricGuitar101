"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { CableIcon, CheckIcon, CircleCheckIcon, MicIcon, PlayIcon, PlusSquareIcon, ShareIcon } from "lucide-react";
import { AmpArt } from "../_components/amp-art";
import { Art, FEATHER } from "../_components/art/art";
import { Avatar } from "../_components/avatar";
import { CROPS, GuitarSvg, PICKUPS, SELECTOR, activeFor } from "../_components/guitar-svg";
import { GuitarPhoto, PHOTO_MAP, photoPct, switchCentre, useGuitarPhoto } from "../_components/guitar-photo";
import { Knob } from "../_components/knob";
import { Metronome } from "../_components/metronome";
import { chime, pluck, stringFreq, tick, uiTick } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { r2 } from "../_lib/music";
import { playThroughRig, type RigState } from "../_lib/rig-audio";
import { AMP_FILES, type AmpType } from "../_theme/art";
import { GUITARS, GUITAR_ORDER, type GuitarType } from "../_theme";
import { cn } from "@/lib/utils";
import type { Answers } from "./onboarding-flow";

export type Level = "beginner" | "intermediate" | "advanced";

function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-5 sm:mb-8">
      <h1 tabIndex={-1} className="t-display text-[40px] outline-none sm:text-[60px] lg:text-[68px]">
        {children}
      </h1>
      {sub && <p className="mt-2 max-w-[48ch] text-[17px] text-(--c-muted)">{sub}</p>}
    </div>
  );
}

/**
 * Roving-tabindex radio props: arrows move and select, like native radios.
 * `onPick` (optional) runs on a deliberate tap, click, Enter or Space, so a
 * single-question step can move on without a Continue; arrows never advance.
 */
function radio<T extends string>(options: readonly T[], value: T | null, onChange: (v: T) => void, opt: T, idx: number, onPick?: (v: T) => void) {
  return {
    role: "radio" as const,
    "aria-checked": value === opt,
    tabIndex: value === opt || (value === null && idx === 0) ? 0 : -1,
    onClick: () => (onPick ?? onChange)(opt),
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = (idx + d + options.length) % options.length;
      onChange(options[n]);
      e.currentTarget.closest("[role=radiogroup]")?.querySelectorAll<HTMLElement>("[role=radio]")[n]?.focus();
    },
  };
}

const CLEAN: RigState = {
  guitarVol: 10,
  guitarTone: 8,
  pickup: 1,
  driveOn: false,
  drive: 4,
  driveTone: 6,
  driveLevel: 6,
  delayOn: false,
  delayTime: 4,
  delayRepeats: 3,
  delayMix: 3,
  gain: 2.5,
  bass: 5,
  mid: 6,
  treble: 6,
  reverb: 2,
  volume: 6,
};

function guitarVoice(type: GuitarType, pos: number) {
  const n = GUITARS[type].selector;
  const on = activeFor(type, pos);
  return {
    pickup: pos / (n - 1),
    pickupKind: on.every((k) => PICKUPS[type][k].kind === "hum") ? ("hum" as const) : ("single" as const),
    pickupBlend: on.length > 1,
  };
}

/* ------------------------------------------------------------------ */
/* Level                                                                */
/* ------------------------------------------------------------------ */
const LEVELS: { id: Level; name: string; line: string }[] = [
  { id: "beginner", name: "Beginner", line: "New, or I know a few chords" },
  { id: "intermediate", name: "Intermediate", line: "I can play some songs" },
  { id: "advanced", name: "Advanced", line: "I jam or gig, and want electric skills" },
];

export function LevelStep({ value, onChange, onPick }: { value: Level | null; onChange: (l: Level) => void; onPick: (l: Level) => void }) {
  const ids = LEVELS.map((l) => l.id);
  return (
    <div className="lg:max-w-[1000px]">
      <Title>How much have you played?</Title>
      <div role="radiogroup" aria-label="Your level" className="grid gap-3 sm:grid-cols-3">
        {LEVELS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            {...radio(
              ids,
              value,
              (v) => {
                onChange(v);
                uiTick();
              },
              l.id,
              i,
              (v) => {
                uiTick();
                onPick(v);
              },
            )}
            className="choice flex min-h-[84px] items-center gap-4 p-4 text-left sm:min-h-[200px] sm:flex-col sm:items-start sm:justify-between sm:p-6"
          >
            {/* one, two, three strings lit */}
            <svg aria-hidden viewBox="0 0 64 40" className="h-9 w-14 shrink-0 sm:h-12 sm:w-20">
              {[6, 14, 22, 30].map((y, k) => (
                <line key={y} x1="0" x2="64" y1={y + 2} y2={y + 2} stroke={k < i + 1 ? "var(--g-accent)" : "#3a3640"} strokeWidth={k < i + 1 ? 2.4 : 1.2} />
              ))}
            </svg>
            <span className="flex flex-col">
              <span className="t-head text-[22px] sm:text-[26px]">{l.name}</span>
              <span className="text-[15px] text-(--c-muted)">{l.line}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Guitar                                                               */
/* ------------------------------------------------------------------ */
const PICKUP_WORDS: Record<GuitarType, string> = {
  "s-style": "Three thin pickups listen to the strings. Thin ones sound bright and glassy.",
  "t-style": "Two thin pickups listen to the strings. Bright, with a bit of twang.",
  "lp-style": "Two wide pickups listen to the strings. Wide ones sound thick and warm.",
  superstrat: "Two wide pickups listen to the strings. Thick and loud, made for riffs with gain.",
};

export function GuitarStep({ value, onChange }: { value: GuitarType; onChange: (g: GuitarType) => void }) {
  const g = GUITARS[value];
  const count = g.selector;
  const [focus, setFocus] = useState<"pickups" | "switch" | "knobs">("pickups");
  const [pos, setPos] = useState(count - 1);
  const [knobs, setKnobs] = useState({ guitarVol: 10, guitarTone: 8 });
  const knobTimer = useRef(0);
  const reduced = usePrefersReducedMotion();
  const photo = useGuitarPhoto(value);
  const [cx, , cw] = CROPS.half;
  const sel = SELECTOR[value];
  const pk = PICKUPS[value];
  const pickX = pk.reduce((s, p) => s + p.x, 0) / pk.length;
  const switchTop = sel.y < 140;
  const pctX = (x: number) => `${r2(((x - cx) / cw) * 100)}%`;
  const posNames = count === 5 ? ["neck", "neck and middle", "middle", "middle and bridge", "bridge"] : ["neck", "both", "bridge"];
  // Photo callouts: where the pickups and the switch are on this guitar's photo.
  const pm = PHOTO_MAP[value];
  const [swX, swY] = switchCentre(value);
  const pkX = pm.pickups.reduce((s, p) => s + p.x, 0) / pm.pickups.length;
  const pkY = pm.pickups[0].y;
  const pkH = Math.max(...pm.pickups.map((p) => p.h));
  const photoSwitchTop = swY < pkY;
  const sw = photoPct("body", swX, swY);
  const pkTop = photoPct("body", pkX, pkY - pkH / 2 - 8);
  const pkBot = photoPct("body", pkX, pkY + pkH / 2 + 8);
  const rig = (p: number, k = knobs) => ({ ...CLEAN, ...k, ...guitarVoice(value, p) });

  const choose = (id: GuitarType) => {
    onChange(id);
    const p = GUITARS[id].selector - 1;
    setPos(p);
    setFocus("pickups");
    playThroughRig({ ...CLEAN, ...knobs, ...guitarVoice(id, p) }, "chord");
  };
  const flick = () => {
    const next = (pos + 1) % count;
    setPos(next);
    setFocus("switch");
    tick(0.22);
    playThroughRig(rig(next), "chord");
  };
  const showPickups = () => {
    setFocus("pickups");
    playThroughRig(rig(pos), "note");
  };
  /** Tapping one pickup on the photo moves the switch to that pickup alone. */
  const soloPickup = (i: number) => {
    const next = Math.min(count - 1, i * 2);
    setPos(next);
    setFocus("switch");
    tick(0.22);
    playThroughRig(rig(next), "note");
  };
  const setKnob = (k: "guitarVol" | "guitarTone", v: number) => {
    const nextK = { ...knobs, [k]: v };
    setKnobs(nextK);
    window.clearTimeout(knobTimer.current);
    knobTimer.current = window.setTimeout(() => playThroughRig(rig(pos, nextK), "note"), 160);
  };

  const label = (kind: "pickups" | "switch", top: boolean, x: string, text: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={focus === kind}
      className={cn(
        "absolute z-10 flex min-h-11 -translate-x-1/2 items-center gap-1.5 rounded-full border px-3 text-[14px] font-semibold whitespace-nowrap backdrop-blur-sm transition-colors",
        top ? "top-0" : "bottom-0",
        focus === kind ? "border-(--g-accent) bg-(--g-accent) text-[#140a00]" : "border-(--c-rule-strong) bg-(--c-ink)/70 text-(--c-text) hover:border-(--c-muted)",
      )}
      style={{ left: x }}
    >
      {text}
    </button>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-center lg:gap-12">
      <div className="lg:order-2">
        <Title>Which guitar looks like yours?</Title>
        <div className="flex gap-3 sm:gap-4">
          {/* Live avatar: backlit, holding the chosen guitar (phone: beside the cards) */}
          <div className="relative w-[34%] shrink-0 lg:hidden">
            <AvatarStage guitar={value} />
          </div>
          <div role="radiogroup" aria-label="Guitar body" className="grid flex-1 grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {GUITAR_ORDER.map((id, i) => (
              <button key={id} type="button" {...radio(GUITAR_ORDER, value, choose, id, i)} className="choice flex flex-col items-center gap-1 p-2 pb-2.5 sm:p-3">
                <GuitarPhoto
                  type={id}
                  crop="card"
                  sizes="(min-width: 1024px) 180px, 40vw"
                  fallback={
                    <span className="relative block aspect-[360/268] w-full">
                      <GuitarSvg type={id} crop="body" label="" />
                    </span>
                  }
                />
                <span className="text-[14px] font-semibold sm:text-[15px]">{GUITARS[id].name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Explained on the guitar itself: the photo, with its real pickups, switch and knobs */}
        {photo ? (
          <div className="relative mx-auto mt-3 max-w-[560px] py-12 sm:mt-4">
            <GuitarPhoto
              type={value}
              crop="body"
              sizes="(min-width: 1024px) 560px, 100vw"
              activePickups={focus === "pickups" ? pm.pickups.map((_, k) => k) : activeFor(value, pos)}
              selectorPos={pos}
              onPickup={soloPickup}
              onSwitch={flick}
              onKnob={() => setFocus((f) => (f === "knobs" ? "pickups" : "knobs"))}
              knobsFocusable
              knobFocus={focus === "knobs"}
              label={`${g.name} guitar in ${g.finish.toLowerCase()}, ${posNames[pos]} pickup${activeFor(value, pos).length > 1 ? "s" : ""} on`}
              fallback={null}
            >
              {/* leader lines from the callouts to the parts */}
              <span
                aria-hidden
                className="pointer-events-none absolute w-0 border-l-[1.5px] border-dashed border-(--g-accent)"
                style={
                  photoSwitchTop
                    ? { left: `${pkBot.x}%`, top: `${pkBot.y}%`, bottom: "-4px" }
                    : { left: `${pkTop.x}%`, top: "-4px", height: `calc(${pkTop.y}% + 4px)` }
                }
              />
              <span
                aria-hidden
                className="pointer-events-none absolute w-0 border-l-[1.5px] border-dashed border-(--g-accent)"
                style={photoSwitchTop ? { left: `${sw.x}%`, top: "-4px", height: `calc(${sw.y}% - 18px)` } : { left: `${sw.x}%`, top: `calc(${sw.y}% + 22px)`, bottom: "-4px" }}
              />
            </GuitarPhoto>
            {label("pickups", !photoSwitchTop, `${pkTop.x}%`, "Pickups", showPickups)}
            {label("switch", photoSwitchTop, `${sw.x}%`, "Switch", flick)}
          </div>
        ) : (
        <div className="relative mx-auto mt-3 max-w-[560px] py-12 sm:mt-4">
          <div className="relative">
            <GuitarSvg
              type={value}
              crop="half"
              activePickups={focus === "pickups" ? pk.map((_, k) => k) : activeFor(value, pos)}
              selectorPos={pos}
              label={`${g.name}, ${posNames[pos]} pickup${activeFor(value, pos).length > 1 ? "s" : ""} on`}
            />
            {/* leader lines */}
            <svg aria-hidden viewBox={`${cx} -40 ${cw} 360`} preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -top-12 -bottom-12 h-[calc(100%+6rem)] w-full overflow-visible">
              <line x1={pickX} y1={switchTop ? 300 : -20} x2={pickX} y2={switchTop ? 175 : 105} stroke="var(--g-accent)" strokeWidth="1.5" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
              <line x1={sel.x} y1={switchTop ? -20 : 300} x2={sel.x} y2={switchTop ? sel.y - 10 : sel.y + 10} stroke="var(--g-accent)" strokeWidth="1.5" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          {label("pickups", !switchTop, pctX(pickX), "Pickups", showPickups)}
          {label("switch", switchTop, pctX(sel.x), "Switch", flick)}
        </div>
        )}
        {focus === "knobs" && (
          <div role="group" aria-label="Guitar knobs" className="mx-auto mb-2 flex max-w-[560px] items-center justify-center gap-6">
            <Knob label="Volume" value={knobs.guitarVol} onChange={(v) => setKnob("guitarVol", v)} variant="guitar" size={60} />
            <Knob label="Tone" value={knobs.guitarTone} onChange={(v) => setKnob("guitarTone", v)} variant="guitar" size={60} />
          </div>
        )}
        <motion.p key={`${value}-${focus}-${pos}`} initial={{ opacity: 0, y: reduced ? 0 : 4 }} animate={{ opacity: 1, y: 0 }} className="mx-auto min-h-[3.2em] max-w-[560px] text-[16px] leading-snug sm:text-[17px]" aria-live="polite">
          {focus === "pickups"
            ? PICKUP_WORDS[value]
            : focus === "knobs"
              ? "Volume and tone on the guitar itself. Keep volume on 10 for lessons; rolling tone down takes the edge off."
              : `The switch picks which pickup listens. Now: ${posNames[pos]}. Toward the neck is warm, toward the bridge is bright.`}
        </motion.p>
      </div>

      <div className="relative hidden h-[min(540px,60dvh)] lg:order-1 lg:block">
        <AvatarStage guitar={value} />
      </div>
    </div>
  );
}

function AvatarStage({ guitar }: { guitar: GuitarType }) {
  const reduced = usePrefersReducedMotion();
  const g = GUITARS[guitar];
  return (
    <div className="relative h-full min-h-[150px] w-full overflow-hidden rounded-[20px] bg-[linear-gradient(180deg,#141017,#07060a_60%,#040305)] ring-1 ring-white/5">
      {/* backlight, breathing slowly like stage haze moving through it */}
      <motion.div
        className="absolute inset-[-10%] bg-[radial-gradient(42%_36%_at_50%_36%,color-mix(in_oklab,var(--g-accent)_55%,transparent),transparent_72%)]"
        animate={reduced ? undefined : { opacity: [0.85, 1, 0.85], scale: [1, 1.04, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* haze band and a floor the light lands on */}
      <div className="absolute inset-x-0 top-[48%] h-[22%] bg-[linear-gradient(180deg,transparent,rgba(255,240,220,0.05),transparent)]" />
      <div className="absolute inset-x-[12%] bottom-[5%] h-[10%] rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--g-accent)_22%,transparent),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/4 bg-[linear-gradient(0deg,#040305,transparent)]" />
      <motion.div key={guitar} initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="absolute inset-0">
        <Art
          id={`avatar/street-hoodie-${guitar}`}
          sizes="(min-width: 1024px) 40vw, 34vw"
          fallback={
            <div className="absolute inset-0 flex items-end justify-center [filter:brightness(0.55)_contrast(1.2)]">
              <Avatar guitar={guitar} title={`Your player holding an ${g.name} guitar`} className="h-[96%] w-auto" />
            </div>
          }
        />
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Amp                                                                  */
/* ------------------------------------------------------------------ */
const AMPS: Record<AmpType, { name: string; tone: Partial<RigState> }> = {
  "practice-amp": { name: "Small practice amp", tone: { gain: 3 } },
  "modelling-amp": { name: "Modelling amp", tone: { gain: 5, reverb: 4, mid: 5 } },
  "headphone-rig": { name: "Headphones or multi-effects", tone: { gain: 2, delayOn: true, delayMix: 3, reverb: 3 } },
  "tube-combo": { name: "Tube combo", tone: { gain: 4.5, bass: 6, treble: 6.5, reverb: 3 } },
};

export function AmpStep({ value, guitar, onChange }: { value: AmpType | null; guitar: GuitarType; onChange: (a: AmpType) => void }) {
  return (
    <div className="lg:max-w-[1080px]">
      <Title sub="Pick the closest. You can change it later in Rig.">What do you plug into?</Title>
      <div role="radiogroup" aria-label="Amp type" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {AMP_FILES.map((id, i) => (
          <button
            key={id}
            type="button"
            {...radio(AMP_FILES, value, (v) => {
              onChange(v);
              playThroughRig({ ...CLEAN, ...guitarVoice(guitar, GUITARS[guitar].selector - 1), ...AMPS[v].tone }, "chord");
            }, id, i)}
            className="choice flex flex-col items-stretch gap-2 p-3 text-left sm:p-4"
          >
            <span className="relative block aspect-[200/170] w-full">
              <Art id={`amps/${id}`} fit="contain" sizes="(min-width: 1024px) 260px, 45vw" feather={FEATHER.oval} fallback={<AmpArt type={id} />} />
            </span>
            <span className="flex min-h-[2.6em] items-start justify-between gap-2 text-[15px] leading-tight font-semibold sm:text-[16px]">
              {AMPS[id].name}
              {value === id && <CheckIcon aria-hidden className="size-4 shrink-0 text-(--g-accent)" strokeWidth={3} />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Listen                                                               */
/* ------------------------------------------------------------------ */
export function ListenStep({
  value,
  onChange,
  onPick,
  onNone,
}: {
  value: Answers["listen"];
  onChange: (v: "mic" | "interface") => void;
  onPick: (v: "mic" | "interface") => void;
  onNone: () => void;
}) {
  const opts = ["mic", "interface"] as const;
  const v = value === "none" ? null : value;
  return (
    <div className="lg:max-w-[860px]">
      <Title sub="So we can tell you which notes rang clean. It all stays on your device.">How should we listen?</Title>
      <div role="radiogroup" aria-label="How we listen" className="grid gap-3 sm:grid-cols-2">
        {opts.map((id, i) => (
          <button key={id} type="button" {...radio(opts, v, (x) => { onChange(x); uiTick(); }, id, i, (x) => { uiTick(); onPick(x); })} className="choice flex min-h-[96px] items-center gap-4 p-5 text-left sm:min-h-[180px] sm:flex-col sm:items-start sm:justify-between sm:p-6">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-(--c-rule-strong)">
              {id === "mic" ? <MicIcon aria-hidden className="size-6" /> : <CableIcon aria-hidden className="size-6" />}
            </span>
            <span className="flex flex-col">
              <span className="t-head text-[22px]">{id === "mic" ? "Phone or laptop mic" : "Audio interface"}</span>
              <span className="text-[15px] text-(--c-muted)">{id === "mic" ? "Set it near the amp" : "Guitar or amp plugged into a box"}</span>
            </span>
          </button>
        ))}
      </div>
      <button type="button" onClick={onNone} className="mt-4 inline-flex min-h-11 items-center px-1 text-[15px] text-(--c-muted) underline underline-offset-4 hover:text-(--c-text)">
        No mic, I&apos;ll check myself
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* First tuning                                                         */
/* ------------------------------------------------------------------ */
export function TuneStep({ tuned, onTuned }: { tuned: boolean; onTuned: () => void }) {
  const [peg, setPeg] = useState(3.1);
  const timer = useRef(0);
  const cents = Math.round((peg - 5) * 20);
  const inTune = Math.abs(cents) <= 4;
  const reduced = usePrefersReducedMotion();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const sound = (c: number) => pluck(stringFreq(6) * Math.pow(2, c / 1200), { gain: 0.7, tone: 0.6, seconds: 2.2 });
  const turn = (v: number) => {
    setPeg(v);
    const c = Math.round((v - 5) * 20);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => sound(c), 140);
    if (Math.abs(c) <= 4 && !tuned) {
      onTuned();
      window.setTimeout(chime, 500);
    }
  };

  const ticks = Array.from({ length: 11 }, (_, k) => (k - 5) * 10);
  const status = inTune ? "In tune" : cents < 0 ? `${-cents} cents flat: tighten` : `${cents} cents sharp: loosen`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
      <div>
        <Title sub="Turn the peg until the needle sits in the middle. The other five come in lesson 1.">Tune your thickest string.</Title>
      </div>
      <div className="panel flex flex-col items-center gap-3 p-5 sm:p-8">
        <div className="relative w-full max-w-[380px]">
          <svg viewBox="0 0 300 170" className="w-full" aria-hidden>
            <path d="M30 150 A120 120 0 0 1 270 150" fill="none" stroke="#2a272f" strokeWidth="10" strokeLinecap="round" />
            <path d="M138 31 A120 120 0 0 1 162 31" fill="none" stroke="var(--c-good)" strokeWidth="10" strokeLinecap="round" />
            {ticks.map((t) => {
              const ang = ((t * 1.6 - 90) * Math.PI) / 180;
              return (
                <line
                  key={t}
                  x1={r2(150 + Math.cos(ang) * 104)}
                  y1={r2(150 + Math.sin(ang) * 104)}
                  x2={r2(150 + Math.cos(ang) * (t % 50 === 0 ? 92 : 98))}
                  y2={r2(150 + Math.sin(ang) * (t % 50 === 0 ? 92 : 98))}
                  stroke="#6f6a73"
                  strokeWidth="2"
                />
              );
            })}
            {/* CSS transform with a view-box origin: a fill-box origin on a zero-width line threw the needle off the dial */}
            <g
              style={{
                transform: `rotate(${Math.max(-80, Math.min(80, cents * 1.6))}deg)`,
                transformOrigin: "150px 150px",
                transformBox: "view-box",
                transition: reduced ? "none" : "transform 320ms cubic-bezier(0.34, 1.4, 0.64, 1)",
              }}
            >
              <line x1="150" y1="150" x2="150" y2="40" stroke={inTune ? "var(--c-good)" : "var(--c-text)"} strokeWidth="3" strokeLinecap="round" />
            </g>
            <circle cx="150" cy="150" r="8" fill="var(--c-text)" />
          </svg>
        </div>
        <div className="-mt-2 flex items-baseline gap-3">
          <span className="t-display text-[48px] leading-none">
            E<span className="sr-only">, low E string:</span>
          </span>
          <p className={cn("flex min-h-7 items-center gap-2 text-[17px] font-semibold", inTune ? "text-(--c-good)" : "text-(--c-text)")} role="status">
            {inTune && <CircleCheckIcon aria-hidden className="size-5 self-center" />}
            {status}
          </p>
        </div>
        <div className="flex items-center gap-6">
          <Knob label="Tuning peg" value={peg} onChange={turn} step={0.1} size={88} variant="guitar" valueText={status} hideLabel />
          <div className="flex flex-col items-start gap-2">
            <span className="text-[15px] font-semibold">Tuning peg</span>
            <span className="text-[13px] text-(--c-muted)">Drag, scroll or use arrows</span>
            <button type="button" onClick={() => sound(cents)} className="btn btn-quiet min-h-11 text-[14px]">
              <PlayIcon aria-hidden className="size-4 fill-current" />
              Pluck it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Rhythm                                                               */
/* ------------------------------------------------------------------ */
/** Founder decision (v7): the onboarding metronome sits at 60 BPM, the tempo of the first lessons. */
const ONBOARDING_BPM = 60;
const GOALS = ["10", "15", "20", "25"] as const;
const DAYS = ["daily", "weekdays", "weekends", "custom"] as const;
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function RhythmStep({ a, set }: { a: Answers; set: (p: Partial<Answers>) => void }) {
  const dayLabel: Record<Answers["days"], string> = { daily: "Every day", weekdays: "Weekdays", weekends: "Weekends", custom: "Pick days" };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center lg:gap-16">
      <div className="min-w-0">
      <Title>When will you play?</Title>
      <div className="flex items-end justify-between gap-4">
        <p className="t-mono text-[64px] leading-none font-semibold sm:text-[88px]">
          {a.goal}
          <span className="ml-2 text-[22px] font-normal text-(--c-muted)">min a day</span>
        </p>
        {/* Phone: the same metronome, smaller, beside the number */}
        <Metronome bpm={ONBOARDING_BPM} size={112} className="-mb-1 lg:hidden" compactLabel />
      </div>
      <div role="radiogroup" aria-label="Daily goal in minutes" className="mt-5 flex flex-wrap gap-2">
        {GOALS.map((m, i) => (
          <button
            key={m}
            type="button"
            {...radio(GOALS, String(a.goal) as (typeof GOALS)[number], (v) => { set({ goal: Number(v) }); uiTick(); }, m, i)}
            className="choice t-mono min-h-12 min-w-[72px] rounded-full px-4 text-[17px]"
          >
            {m}
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label="Which days" className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {DAYS.map((d, i) => (
          <button key={d} type="button" {...radio(DAYS, a.days, (v) => { set({ days: v }); uiTick(); }, d, i)} className="choice min-h-12 rounded-full px-5 text-[15px] font-semibold">
            {dayLabel[d]}
          </button>
        ))}
      </div>
      {a.days === "custom" && (
        <div role="group" aria-label="Practice days" className="mt-4 flex flex-wrap gap-2">
          {DAY_NAMES.map((n, k) => (
            <button
              key={n}
              type="button"
              aria-pressed={a.customDays[k]}
              onClick={() => set({ customDays: a.customDays.map((x, j) => (j === k ? !x : x)) })}
              className="choice flex size-12 items-center justify-center rounded-full text-[13px] font-semibold"
            >
              {n}
            </button>
          ))}
        </div>
      )}
      </div>
      <Metronome bpm={ONBOARDING_BPM} size={300} className="hidden lg:flex" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Add to home screen                                                   */
/* ------------------------------------------------------------------ */
export function HomeStep() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
      <Title sub="On iPhone, practice reminders only arrive from the home screen.">Put it on your home screen.</Title>
      <ol className="flex flex-col gap-3">
        {[
          { Icon: ShareIcon, text: "Tap Share in Safari" },
          { Icon: PlusSquareIcon, text: "Choose Add to Home Screen" },
        ].map(({ Icon, text }, k) => (
          <li key={text} className="panel flex items-center gap-4 p-4 sm:p-5">
            <span className="t-mono text-[20px] text-(--g-accent)">{k + 1}</span>
            <span className="flex size-12 items-center justify-center rounded-2xl border border-(--c-rule-strong) bg-(--c-ink)">
              <Icon aria-hidden className="size-6" />
            </span>
            <span className="text-[17px] font-semibold">{text}</span>
          </li>
        ))}
        <li className="px-1 text-[15px] text-(--c-muted)">On Android or a laptop, choose Install in the browser menu.</li>
      </ol>
    </div>
  );
}
