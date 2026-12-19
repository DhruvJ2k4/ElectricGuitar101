import { useId } from "react";
import { GUITARS, type GuitarType } from "../_theme/guitars";
import { cn } from "@/lib/utils";

/** Simplified guitar body silhouettes for the avatar (centred on 0,0, body ~60 wide). */
const BODY: Record<GuitarType, string> = {
  "s-style":
    "M-26 -22 C-30 -34 -18 -38 -10 -30 C-4 -24 4 -24 10 -30 C20 -40 34 -30 28 -16 C26 -8 34 0 34 12 C34 30 18 40 0 40 C-18 40 -34 30 -34 12 C-34 0 -26 -8 -28 -14 Z",
  "t-style":
    "M-22 -30 C-10 -36 -2 -30 0 -26 C4 -22 6 -24 14 -28 C26 -34 32 -20 30 -12 C28 -4 34 4 34 14 C34 32 18 40 0 40 C-18 40 -34 32 -34 14 C-34 2 -26 -6 -28 -16 C-30 -24 -28 -28 -22 -30 Z",
  "lp-style":
    "M-20 -28 C-8 -34 0 -28 2 -22 C4 -18 10 -18 16 -22 C24 -28 30 -18 28 -10 C26 -2 34 6 34 16 C34 32 18 40 0 40 C-18 40 -34 32 -34 16 C-34 4 -24 -2 -26 -12 C-28 -20 -26 -26 -20 -28 Z",
  superstrat:
    "M-30 -34 C-26 -38 -18 -32 -10 -26 C-4 -22 4 -22 10 -28 C20 -40 38 -40 30 -18 C26 -8 34 0 34 12 C34 30 18 40 0 40 C-18 40 -34 30 -34 12 C-34 0 -24 -10 -26 -18 C-28 -24 -34 -30 -30 -34 Z",
};

/**
 * The player: a stylised silhouette under a stage light, holding the learner's
 * guitar in its finish. Variant "bust" crops to head, shoulders and guitar for chips.
 */
export function Avatar({
  guitar,
  variant = "full",
  className,
  title,
}: {
  guitar: GuitarType;
  variant?: "full" | "bust";
  className?: string;
  title?: string;
}) {
  const id = useId().replace(/:/g, "");
  const g = GUITARS[guitar];
  const viewBox = variant === "bust" ? "40 20 130 130" : "0 0 220 300";
  return (
    <svg viewBox={viewBox} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} className={cn("block", className)}>
      {title && <title>{title}</title>}
      <defs>
        <radialGradient id={`${id}-finish`} cx="0.45" cy="0.55" r="0.65">
          <stop offset="0" stopColor={g.finishStops[0]} />
          <stop offset="0.45" stopColor={g.finishStops[1]} />
          <stop offset="0.8" stopColor={g.finishStops[2]} />
          <stop offset="1" stopColor={g.finishStops[3]} />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0.35" stopColor={g.accent} stopOpacity="0" />
          <stop offset="1" stopColor={g.accent} stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`${id}-cone`} cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#fff3e0" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff3e0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-body`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2a2630" />
          <stop offset="1" stopColor="#141217" />
        </linearGradient>
      </defs>
      {variant === "full" && (
        <>
          <path d="M80 0 L140 0 L210 300 L10 300 Z" fill={`url(#${id}-cone)`} />
          <ellipse cx="110" cy="292" rx="62" ry="7" fill="#000" opacity="0.6" />
        </>
      )}
      {/* legs */}
      <path d="M88 200 L80 290 L98 290 L106 212 L114 212 L122 290 L140 290 L132 200 Z" fill={`url(#${id}-body)`} />
      {/* torso */}
      <path
        d="M70 92 C78 84 96 82 110 82 C124 82 142 84 150 92 C156 120 150 160 140 206 L80 206 C70 160 64 120 70 92 Z"
        fill={`url(#${id}-body)`}
        stroke={`url(#${id}-rim)`}
        strokeWidth="2"
      />
      {/* neck + head + hair */}
      <rect x="102" y="66" width="16" height="20" rx="6" fill="#221f27" />
      <circle cx="110" cy="52" r="21" fill="#2a2630" stroke={`url(#${id}-rim)`} strokeWidth="2" />
      <path d="M88 50 C88 30 104 24 114 26 C128 28 134 40 132 52 C126 42 116 38 104 40 C96 41 90 46 88 50 Z" fill="#141217" />
      {/* strap */}
      <path d="M140 92 L84 176" stroke="#0c0b0e" strokeWidth="7" strokeLinecap="round" />
      {/* guitar neck, fretting arm reaches it */}
      <g transform="rotate(-32 120 160)">
        <rect x="18" y="155" width="92" height="9" rx="2" fill="#3a2a1c" />
        {[0.1, 0.2, 0.29, 0.37, 0.45, 0.52, 0.58].map((f, i) => (
          <line key={i} x1={110 - f * 92} x2={110 - f * 92} y1="155" y2="164" stroke="#c9ced6" strokeWidth="0.8" opacity="0.7" />
        ))}
        <path d="M6 152 L20 154 L20 165 L6 167 Z" fill={g.accent} opacity="0.95" />
      </g>
      {/* guitar body */}
      <g transform="translate(124 168) rotate(-32) scale(0.92)">
        <path d={BODY[guitar]} fill={`url(#${id}-finish)`} stroke={guitar === "superstrat" ? g.accent2 : "rgba(0,0,0,0.4)"} strokeWidth={guitar === "superstrat" ? 2 : 1} />
        <rect x="-10" y="-6" width="20" height="5" rx="1.5" fill="#111" opacity="0.85" />
        <rect x="-10" y="8" width="20" height="5" rx="1.5" fill="#111" opacity="0.85" />
        <rect x="-12" y="22" width="24" height="3" rx="1" fill="#d8dce2" opacity="0.8" />
      </g>
      {/* arms */}
      <path d="M76 98 C62 118 56 136 66 146 C72 150 80 142 86 128" fill="none" stroke="#2a2630" strokeWidth="13" strokeLinecap="round" />
      <path d="M146 100 C156 124 150 150 134 168" fill="none" stroke="#2a2630" strokeWidth="13" strokeLinecap="round" />
      <path d="M146 100 C156 124 150 150 134 168" fill="none" stroke={`url(#${id}-rim)`} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}
