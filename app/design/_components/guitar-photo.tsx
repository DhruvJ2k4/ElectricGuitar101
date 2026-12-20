"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Art, useArt } from "./art/art";
import { GUITAR_FILES } from "../_theme/art";
import { GUITARS, type GuitarType } from "../_theme/guitars";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { r2 } from "../_lib/music";
import { cn } from "@/lib/utils";

/**
 * Where things are on each guitar photo, in image pixels (all photos are
 * 1935 × 1080, front-on, body left, neck right, low E along the top edge).
 * Measured from public/art/guitars/<file>.webp. If a photo is regenerated,
 * re-measure: open it with a pixel grid and update these numbers.
 */
export const PHOTO = { w: 1935, h: 1080 } as const;

interface PhotoPickup {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Degrees, clockwise (a slanted bridge pickup leans its top toward the neck). */
  rot: number;
}
interface PhotoSwitch {
  kind: "blade" | "toggle";
  /** Blade: slot from the bridge end to the neck end. Toggle: centre, lever travel up (neck) / down (bridge). */
  from: [number, number];
  to: [number, number];
}
interface PhotoKnob {
  x: number;
  y: number;
  r: number;
  role: "volume" | "tone";
}
export interface PhotoMap {
  /** Neck first, like PICKUPS in guitar-svg. */
  pickups: PhotoPickup[];
  selector: PhotoSwitch;
  knobs: PhotoKnob[];
}

export const PHOTO_MAP: Record<GuitarType, PhotoMap> = {
  "s-style": {
    pickups: [
      { x: 651, y: 540, w: 38, h: 112, rot: 0 },
      { x: 549, y: 545, w: 38, h: 112, rot: 0 },
      { x: 453, y: 545, w: 38, h: 112, rot: 8 },
    ],
    selector: { kind: "blade", from: [455, 735], to: [500, 690] },
    knobs: [
      { x: 436, y: 638, r: 26, role: "volume" },
      { x: 402, y: 707, r: 26, role: "tone" },
      { x: 354, y: 765, r: 26, role: "tone" },
    ],
  },
  "t-style": {
    pickups: [
      { x: 645, y: 540, w: 34, h: 116, rot: 0 },
      { x: 437, y: 542, w: 44, h: 116, rot: 6 },
    ],
    selector: { kind: "blade", from: [388, 708], to: [426, 708] },
    knobs: [
      { x: 357, y: 708, r: 28, role: "volume" },
      { x: 247, y: 708, r: 28, role: "tone" },
    ],
  },
  "lp-style": {
    pickups: [
      { x: 693, y: 542, w: 86, h: 170, rot: 0 },
      { x: 497, y: 542, w: 86, h: 170, rot: 0 },
    ],
    selector: { kind: "toggle", from: [773, 417], to: [773, 373] },
    knobs: [
      { x: 333, y: 690, r: 28, role: "volume" },
      { x: 225, y: 690, r: 28, role: "volume" },
      { x: 384, y: 775, r: 28, role: "tone" },
      { x: 275, y: 773, r: 28, role: "tone" },
    ],
  },
  superstrat: {
    pickups: [
      { x: 631, y: 555, w: 70, h: 132, rot: 0 },
      { x: 476, y: 555, w: 70, h: 132, rot: 0 },
    ],
    selector: { kind: "blade", from: [462, 755], to: [510, 705] },
    knobs: [
      { x: 438, y: 685, r: 24, role: "volume" },
      { x: 357, y: 778, r: 24, role: "tone" },
    ],
  },
};

/** Crops in image pixels: [x, y, w, h]. */
export const PHOTO_CROPS = {
  /** Whole guitar, trimmed top and bottom. */
  full: [0, 190, 1935, 720],
  /** Body and the first frets (onboarding explainer). */
  body: [40, 225, 1100, 645],
  /** Picker cards. */
  card: [40, 190, 1000, 740],
} as const satisfies Record<string, readonly [number, number, number, number]>;
export type PhotoCrop = keyof typeof PHOTO_CROPS;

/** Where the selector thumb sits for a position (0 = neck). */
function switchPoint(sel: PhotoSwitch, pos: number, count: number): [number, number] {
  if (sel.kind === "toggle") {
    const [cx, cy] = [(sel.from[0] + sel.to[0]) / 2, (sel.from[1] + sel.to[1]) / 2];
    const t = count > 1 ? pos / (count - 1) : 0; // 0 neck (up) … 1 bridge (down)
    return [r2(cx + (sel.from[0] - sel.to[0]) * (t - 0.5)), r2(cy + (sel.from[1] - sel.to[1]) * (t - 0.5))];
  }
  const t = count > 1 ? 1 - pos / (count - 1) : 0; // from = bridge end
  return [r2(sel.from[0] + (sel.to[0] - sel.from[0]) * t), r2(sel.from[1] + (sel.to[1] - sel.from[1]) * t)];
}

export function switchCentre(type: GuitarType): [number, number] {
  const s = PHOTO_MAP[type].selector;
  return [(s.from[0] + s.to[0]) / 2, (s.from[1] + s.to[1]) / 2];
}

/** True when the photo for this guitar is in public/art. */
export function useGuitarPhoto(type: GuitarType): boolean {
  const cut = useArt(`guitars/${GUITAR_FILES[type]}-cut`);
  const raw = useArt(`guitars/${GUITAR_FILES[type]}`);
  return Boolean(cut.wide || raw.wide);
}

/**
 * The learner's guitar as a photo, cut out of its black studio backdrop, with
 * the interactive bits laid over it: active pickups glow, the selector shows its
 * position, and pickups, switch and knobs are tappable. Coordinates come from
 * PHOTO_MAP, so overlays stay on the real parts at any size. Falls back to
 * `fallback` (the drawn guitar) when the photo isn't there.
 */
export function GuitarPhoto({
  type,
  crop = "full",
  activePickups,
  selectorPos,
  onPickup,
  onSwitch,
  onKnob,
  knobsFocusable = false,
  knobFocus,
  label = "",
  fallback,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  priority = false,
  className,
  children,
}: {
  type: GuitarType;
  crop?: PhotoCrop;
  activePickups?: number[];
  selectorPos?: number;
  onPickup?: (i: number) => void;
  onSwitch?: () => void;
  onKnob?: (role: "volume" | "tone") => void;
  /** Put the first knob hotspot in the tab order (when it opens something no other control does). */
  knobsFocusable?: boolean;
  /** Ring the knobs on the photo: all (true) or one role. */
  knobFocus?: boolean | "volume" | "tone" | null;
  /** Accessible name. Empty: decorative (e.g. inside a labelled card). */
  label?: string;
  fallback: ReactNode;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Extra overlays in viewport space (callouts). */
  children?: ReactNode;
}) {
  const reduced = usePrefersReducedMotion();
  const has = useGuitarPhoto(type);
  if (!has) return <>{fallback}</>;

  const g = GUITARS[type];
  const map = PHOTO_MAP[type];
  const [cx, cy, cw, ch] = PHOTO_CROPS[crop];
  const count = g.selector;
  const pos = Math.max(0, Math.min(count - 1, selectorPos ?? count - 1));
  const lit = new Set(activePickups ?? []);
  const interactive = Boolean(onPickup || onSwitch || onKnob);
  // Fade the photo where the crop cuts through the guitar (the neck on the right).
  const cutsNeck = cx + cw < 1800;
  const fx = (f: number) => `${r2(((cx + cw * f) / PHOTO.w) * 100)}%`;
  const fy = (f: number) => `${r2(((cy + ch * f) / PHOTO.h) * 100)}%`;
  const feather = `linear-gradient(90deg, transparent ${fx(0)}, #000 ${fx(0.02)}, #000 ${fx(cutsNeck ? 0.8 : 0.98)}, transparent ${fx(1)}), linear-gradient(180deg, transparent ${fy(0)}, #000 ${fy(0.04)}, #000 ${fy(0.96)}, transparent ${fy(1)})`;
  const pct = (x: number, y: number) => ({ left: `${r2((x / PHOTO.w) * 100)}%`, top: `${r2((y / PHOTO.h) * 100)}%` });
  const [sx, sy] = switchPoint(map.selector, pos, count);
  const [scx, scy] = switchCentre(type);

  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio: `${cw} / ${ch}` }}>
      <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute"
        style={{
          left: `${r2((-cx / cw) * 100)}%`,
          top: `${r2((-cy / ch) * 100)}%`,
          width: `${r2((PHOTO.w / cw) * 100)}%`,
          height: `${r2((PHOTO.h / ch) * 100)}%`,
        }}
      >
        <motion.div
          key={type}
          role={label ? "img" : undefined}
          aria-label={label || undefined}
          aria-hidden={label ? undefined : true}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Art
            id={`guitars/${GUITAR_FILES[type]}`}
            prefer={`guitars/${GUITAR_FILES[type]}-cut`}
            knockout
            fit="cover"
            sizes={sizes}
            priority={priority}
            feather={feather}
            fallback={null}
          />
        </motion.div>

        {/* Lit pickups and the selector position, drawn on the photo's own pixels */}
        <svg aria-hidden viewBox={`0 0 ${PHOTO.w} ${PHOTO.h}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <filter id={`gp-glow-${type}`} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          {map.pickups.map((p, i) => {
            const on = lit.has(i);
            return (
              <g key={i} transform={`rotate(${p.rot} ${p.x} ${p.y})`} style={{ opacity: on ? 1 : 0, transition: reduced ? undefined : "opacity 220ms ease-out" }}>
                <rect x={p.x - p.w / 2 - 14} y={p.y - p.h / 2 - 14} width={p.w + 28} height={p.h + 28} rx={22} fill={g.accent} opacity={0.6} filter={`url(#gp-glow-${type})`} style={{ mixBlendMode: "screen" }} />
                <rect x={p.x - p.w / 2 - 6} y={p.y - p.h / 2 - 6} width={p.w + 12} height={p.h + 12} rx={p.w > 60 ? 10 : (p.w + 12) / 2} fill="none" stroke={g.accent} strokeWidth={4} />
              </g>
            );
          })}
          {selectorPos !== undefined &&
            (map.selector.kind === "blade" ? (
              <g>
                {Array.from({ length: count }, (_, k) => {
                  const [tx, ty] = switchPoint(map.selector, k, count);
                  return <circle key={k} cx={tx} cy={ty} r={4.5} fill={k === pos ? g.accent : "rgba(255,255,255,0.55)"} />;
                })}
                <circle cx={sx} cy={sy} r={13} fill="none" stroke={g.accent} strokeWidth={4} style={{ transition: reduced ? undefined : "cx 220ms cubic-bezier(0.22,1,0.36,1), cy 220ms cubic-bezier(0.22,1,0.36,1)" }} />
              </g>
            ) : (
              <g>
                <circle cx={scx} cy={scy} r={34} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                <line x1={scx} y1={scy} x2={sx} y2={sy} stroke={g.accent} strokeWidth={7} strokeLinecap="round" />
                <circle cx={sx} cy={sy} r={8} fill={g.accent} />
              </g>
            ))}
          {knobFocus &&
            map.knobs
              .filter((k) => knobFocus === true || k.role === knobFocus)
              .map((k, i) => <circle key={i} cx={k.x} cy={k.y} r={k.r + 10} fill="none" stroke={g.accent} strokeWidth={4} />)}
        </svg>

        {/* Tap targets on the real parts. Pointer shortcuts: every one has a labelled control elsewhere. */}
        {interactive && (
          <div className="absolute inset-0">
            {onPickup &&
              map.pickups.map((p, i) => (
                <button
                  key={`p${i}`}
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  onClick={() => onPickup(i)}
                  className="gp-hot absolute -translate-x-1/2 -translate-y-1/2 rounded-[10px]"
                  style={{ ...pct(p.x, p.y), width: `${r2(((p.w + 40) / PHOTO.w) * 100)}%`, height: `${r2(((p.h + 30) / PHOTO.h) * 100)}%`, rotate: `${p.rot}deg` }}
                />
              ))}
            {onSwitch && (
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={onSwitch}
                className="gp-hot absolute size-11 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={pct(scx, scy)}
              />
            )}
            {onKnob &&
              map.knobs.map((k, i) => (
                <button
                  key={`k${i}`}
                  type="button"
                  tabIndex={knobsFocusable && i === 0 ? 0 : -1}
                  aria-hidden={knobsFocusable && i === 0 ? undefined : true}
                  aria-label={knobsFocusable && i === 0 ? "Volume and tone knobs" : undefined}
                  aria-expanded={knobsFocusable && i === 0 ? Boolean(knobFocus) : undefined}
                  onClick={() => onKnob(k.role)}
                  className="gp-hot absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ ...pct(k.x, k.y), width: `max(32px, ${r2((((k.r + 14) * 2) / PHOTO.w) * 100)}%)`, aspectRatio: "1" }}
                />
              ))}
          </div>
        )}
      </div>
      </div>
      {children}
    </div>
  );
}

/** Viewport-relative position (percent) of an image point for a crop. */
export function photoPct(crop: PhotoCrop, x: number, y: number): { x: number; y: number } {
  const [cx, cy, cw, ch] = PHOTO_CROPS[crop];
  return { x: r2(((x - cx) / cw) * 100), y: r2(((y - cy) / ch) * 100) };
}
