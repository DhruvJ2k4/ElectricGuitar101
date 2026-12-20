"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { Art } from "./art/art";
import type { ArtId } from "../_theme/art";
import { r2 } from "../_lib/music";
import { cn } from "@/lib/utils";

/**
 * Badges are guitar picks. The material is the tier, from everyday celluloid to
 * a glass pick with a glowing tube filament. Drawn in SVG until the photo art
 * (docs/brand/art-prompts.md, section 6) lands in public/art/badges.
 */
export type PickTier = 1 | 2 | 3 | 4 | 5;

/**
 * Where the pick sits in its photo (fractions of the 1200 px square): centre and
 * size. Used to zoom the photo so the pick fills the badge like the drawing does.
 * Measured from public/art/badges; re-measure if a photo is regenerated.
 */
interface PickFrame {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export const PICK_TIERS: Record<PickTier, { material: string; rarity: string; art: ArtId; glow: string; frame?: PickFrame }> = {
  1: { material: "Celluloid", rarity: "Common", art: "badges/pick-t1-celluloid", glow: "#E08A3C", frame: { cx: 0.475, cy: 0.4725, w: 0.45, h: 0.53 } },
  2: { material: "Rosewood", rarity: "Uncommon", art: "badges/pick-t2-wood", glow: "#B8703F", frame: { cx: 0.4808, cy: 0.4846, w: 0.339, h: 0.4175 } },
  3: { material: "Obsidian", rarity: "Rare", art: "badges/pick-t3-stone", glow: "#9FB4C8", frame: { cx: 0.4842, cy: 0.4758, w: 0.465, h: 0.53 } },
  4: { material: "Titanium", rarity: "Epic", art: "badges/pick-t4-metal", glow: "#7FB2FF" },
  5: { material: "Glowing tube", rarity: "Legendary", art: "badges/pick-t5-tube", glow: "#FF9B3D" },
};

/** Classic teardrop pick, 200 × 220. */
export const PICK_PATH =
  "M100 212 C84 198 26 138 15 88 C7 44 36 10 100 10 C164 10 193 44 185 88 C174 138 116 198 100 212 Z";
const INNER_PATH =
  "M100 196 C87 184 38 132 29 90 C23 54 46 26 100 26 C154 26 177 54 171 90 C162 132 113 184 100 196 Z";

export function PickBadge({
  tier,
  className,
  sheen = false,
  label,
  dim = false,
  photoPx = 320,
}: {
  tier: PickTier;
  /** Largest CSS width the badge shows at, so the photo loads sharp enough. */
  photoPx?: number;
  className?: string;
  /** Sweep a single band of light across the face (used once, in the reveal). */
  sheen?: boolean;
  label?: string;
  /** Not earned yet: drawn as an outline. */
  dim?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const t = PICK_TIERS[tier];
  const clip = `url(#${id}-clip)`;

  const svg = (
    <svg viewBox="0 0 200 230" className="block h-full w-full overflow-visible" aria-hidden>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={PICK_PATH} />
        </clipPath>
        <filter id={`${id}-shadow`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}-glow`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-gloss`} cx="0.32" cy="0.18" r="0.55">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>

        {/* 1 celluloid: tortoiseshell mottling */}
        <linearGradient id={`${id}-cell`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#F0B04A" />
          <stop offset="0.5" stopColor="#C46D1E" />
          <stop offset="1" stopColor="#6A2A08" />
        </linearGradient>
        <filter id={`${id}-tort`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.028" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 0.09  0 0 0 0 0.025  0 0 0 0 0.005  4.6 0 0 0 -1.9" />
        </filter>

        {/* 2 rosewood: long grain */}
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7A3F22" />
          <stop offset="0.5" stopColor="#552815" />
          <stop offset="1" stopColor="#2E140A" />
        </linearGradient>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.11 0.006" numOctaves="2" seed="9" />
          <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.04  0 0 0 0 0.02  4 0 0 0 -1.7" />
        </filter>

        {/* 3 obsidian */}
        <radialGradient id={`${id}-obs`} cx="0.4" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#2A2C33" />
          <stop offset="0.6" stopColor="#0D0E12" />
          <stop offset="1" stopColor="#040406" />
        </radialGradient>
        <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6EEF8" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#6E7C8C" stopOpacity="0.25" />
          <stop offset="1" stopColor="#C3D2E2" stopOpacity="0.7" />
        </linearGradient>

        {/* 4 titanium */}
        <linearGradient id={`${id}-ti`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#7E858E" />
          <stop offset="0.35" stopColor="#D5DAE0" />
          <stop offset="0.6" stopColor="#9AA1AA" />
          <stop offset="1" stopColor="#C9CED5" />
        </linearGradient>
        <filter id={`${id}-brush`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.003 0.9" numOctaves="2" seed="2" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 -0.12" />
        </filter>
        <linearGradient id={`${id}-heat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B78E0" />
          <stop offset="0.5" stopColor="#2A5DB8" />
          <stop offset="1" stopColor="#D9A64A" />
        </linearGradient>

        {/* 5 glass + filament */}
        <radialGradient id={`${id}-glass`} cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor="#FF9B3D" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#FF6A1A" stopOpacity="0.1" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
        </radialGradient>
      </defs>

      {/* floor shadow */}
      <ellipse cx="100" cy="222" rx="54" ry="6" fill="#000" opacity="0.6" filter={`url(#${id}-shadow)`} />

      {dim ? (
        <path d={PICK_PATH} fill="rgba(255,255,255,0.03)" stroke="rgba(243,238,230,0.28)" strokeWidth="2.5" strokeDasharray="6 6" />
      ) : (
        <>
          {tier === 5 && <path d={PICK_PATH} fill={t.glow} opacity="0.5" filter={`url(#${id}-shadow)`} transform="translate(0 4)" />}
          <g clipPath={clip}>
            {tier === 1 && (
              <>
                <rect width="200" height="230" fill={`url(#${id}-cell)`} />
                <rect width="200" height="230" filter={`url(#${id}-tort)`} />
                <rect width="200" height="230" fill={`url(#${id}-gloss)`} />
                {/* worn spot at the tip, where it meets the strings */}
                <ellipse cx="100" cy="204" rx="16" ry="9" fill="#F2C27A" opacity="0.35" />
              </>
            )}
            {tier === 2 && (
              <>
                <rect width="200" height="230" fill={`url(#${id}-wood)`} />
                <rect width="200" height="230" filter={`url(#${id}-grain)`} />
                <rect width="200" height="230" fill={`url(#${id}-gloss)`} opacity="0.6" />
              </>
            )}
            {tier === 3 && (
              <>
                <rect width="200" height="230" fill={`url(#${id}-obs)`} />
                {/* knapped facets */}
                <path d="M100 26 L171 90 L100 120 Z" fill="#fff" opacity="0.05" />
                <path d="M29 90 L100 120 L100 196 Z" fill="#fff" opacity="0.035" />
                <path d="M100 26 L29 90 L100 120 Z" fill="#9FB4C8" opacity="0.08" />
                <path d="M40 46 L86 30 L58 78 Z" fill="#fff" opacity="0.22" />
                <path d={INNER_PATH} fill="none" stroke={`url(#${id}-bevel)`} strokeWidth="2" />
              </>
            )}
            {tier === 4 && (
              <>
                <rect width="200" height="230" fill={`url(#${id}-ti)`} />
                <rect width="200" height="230" filter={`url(#${id}-brush)`} opacity="0.55" />
                <path d={PICK_PATH} fill="none" stroke={`url(#${id}-heat)`} strokeWidth="16" opacity="0.7" filter={`url(#${id}-glow)`} />
                {/* engraved bolt */}
                <path d="M112 54 L76 122 L100 122 L86 176 L128 98 L103 98 Z" fill="#3B4048" opacity="0.85" />
                <path d="M112 54 L76 122 L100 122 L86 176" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.2" transform="translate(1 1)" />
              </>
            )}
            {tier === 5 && (
              <>
                <rect width="200" height="230" fill="#120B08" opacity="0.55" />
                <rect width="200" height="230" fill={`url(#${id}-glass)`} />
                {/* filament supports */}
                <path d="M78 176 L78 112 M122 176 L122 112" stroke="#8A8F96" strokeWidth="2" />
                <path d="M78 112 L86 92 L94 112 L100 92 L106 112 L114 92 L122 112" fill="none" stroke="#FFB347" strokeWidth="7" filter={`url(#${id}-glow)`} />
                <path d="M78 112 L86 92 L94 112 L100 92 L106 112 L114 92 L122 112" fill="none" stroke="#FFF1C8" strokeWidth="2" strokeLinejoin="round" />
                <path d="M44 58 C58 32 92 22 118 26" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
            {sheen && (
              <motion.rect
                y="0"
                width="70"
                height="230"
                fill={`url(#${id}-sheen)`}
                transform="skewX(-18)"
                initial={{ x: -120 }}
                animate={{ x: 300 }}
                transition={{ duration: 1.1, delay: 0.75, ease: [0.4, 0, 0.2, 1] }}
              />
            )}
          </g>
          <path
            d={PICK_PATH}
            fill="none"
            stroke={tier === 5 ? "rgba(255,255,255,0.6)" : tier === 3 ? "#C3D2E2" : "rgba(255,255,255,0.22)"}
            strokeWidth={tier === 5 ? 2 : 1.2}
          />
        </>
      )}
    </svg>
  );

  // Photo picks: zoom so the pick fills the badge (85% wide or 88% tall, like the
  // drawing), drop the black backdrop, and crop the reflection under it.
  const f = t.frame;
  const ASPECT = 200 / 230;
  const zoom = f ? Math.min(0.85 / f.w, 0.88 / (f.h * ASPECT)) : 1;
  const imgStyle = f
    ? {
        position: "absolute" as const,
        maxWidth: "none",
        width: `${r2(zoom * 100)}%`,
        height: `${r2(zoom * ASPECT * 100)}%`,
        left: `${r2(50 - f.cx * zoom * 100)}%`,
        top: `${r2(50 - f.cy * zoom * ASPECT * 100)}%`,
      }
    : undefined;

  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("relative aspect-[200/230]", className)}>
      {dim ? svg : <Art id={t.art} fallback={svg} knockout className="overflow-hidden" imgStyle={imgStyle} sizes={`${Math.round(photoPx * zoom)}px`} />}
    </div>
  );
}
