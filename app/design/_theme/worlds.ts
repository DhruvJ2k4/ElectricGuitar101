import type { CSSProperties } from "react";

/**
 * Genre worlds. Each playlist opens into its own world: palette, display face,
 * living background and list styling. Tokens are emitted as CSS custom
 * properties (`--w-*`) so any screen can be skinned with `worldVars(id)`.
 *
 * Contrast: `ink` and `muted` were checked against `bg` and `surface` for
 * WCAG AA (4.5:1) with scripts/contrast check during the concept build.
 */
export type WorldId = "bombay-fuzz" | "arena" | "iron" | "juke-joint" | "fuzz-zine";

export type BackgroundKind = "rain-neon" | "spotlights" | "smoke-embers" | "smoke-bokeh" | "halftone-glitch";

export interface WorldPalette {
  /** Page background (the world's night). */
  bg: string;
  /** Slightly lifted surface for scrims and rows. */
  surface: string;
  /** Primary text. */
  ink: string;
  /** Secondary text, AA on bg and surface. */
  muted: string;
  /** Main accent: buttons, focus, the world's signature light. */
  accent: string;
  /** Second accent: used sparingly, never for body text. */
  accent2: string;
  /** Third light (rain, haze, smoke tint). Decorative. */
  accent3: string;
  /** Text colour that sits on `accent`. */
  onAccent: string;
  /** Accent safe for small text on bg/surface (AA). */
  accentText: string;
}

export interface World {
  id: WorldId;
  name: string;
  /** Optional name in another script, shown as a decorative second line. */
  nativeName?: { text: string; lang: string };
  genre: string;
  blurb: string;
  /** CSS variable that holds the display face (set by app/design/layout.tsx). */
  displayFont: string;
  /** Extra display styling that makes the face sing. */
  displayStyle: CSSProperties;
  palette: WorldPalette;
  background: BackgroundKind;
  /** What the background is, for the screen-reader description. */
  backgroundLabel: string;
}

export const WORLDS: Record<WorldId, World> = {
  "bombay-fuzz": {
    id: "bombay-fuzz",
    name: "Bombay Fuzz",
    nativeName: { text: "बॉम्बे फ़ज़", lang: "hi" },
    genre: "Hindi rock",
    blurb:
      "Film-rock riffs and stadium choruses. Songs you already know by heart, played on your own guitar.",
    displayFont: "var(--font-tiltneon), var(--font-yatra)",
    displayStyle: { letterSpacing: "0.01em", lineHeight: 1.05 },
    palette: {
      bg: "#04161A",
      surface: "#0A242A",
      ink: "#F4F1E8",
      muted: "#9FC3C2",
      accent: "#FFB000",
      accent2: "#FF3B30",
      accent3: "#36E2D8",
      onAccent: "#1A1000",
      accentText: "#FFB000",
    },
    background: "rain-neon",
    backgroundLabel: "Monsoon rain falling past a flickering neon sign",
  },
  arena: {
    id: "arena",
    name: "Arena",
    genre: "Classic rock",
    blurb:
      "Big riffs, power chords and a crowd in your head. Classic rock is where most players learn to hit hard and stay in time.",
    displayFont: "var(--font-shoulders)",
    displayStyle: {
      fontWeight: 900,
      textTransform: "uppercase",
      letterSpacing: "-0.01em",
      lineHeight: 0.86,
      fontVariationSettings: '"opsz" 72',
    },
    palette: {
      bg: "#0B0B0D",
      surface: "#17161A",
      ink: "#F4EFE6",
      muted: "#A9A39A",
      accent: "#FF7A1A",
      accent2: "#F4EFE6",
      accent3: "#FFD9B0",
      onAccent: "#1A0B00",
      accentText: "#FF7A1A",
    },
    background: "spotlights",
    backgroundLabel: "Spotlight beams sweeping through stage haze",
  },
  iron: {
    id: "iron",
    name: "Iron",
    genre: "Metal",
    blurb:
      "Palm mutes, tight low riffs and gain you have to control. Metal rewards precision first and speed later.",
    displayFont: "var(--font-pirata)",
    displayStyle: { letterSpacing: "0.02em", lineHeight: 0.95 },
    palette: {
      bg: "#060607",
      surface: "#121315",
      ink: "#E9ECEF",
      muted: "#A3AAB2",
      accent: "#E0202E",
      accent2: "#B9C0C8",
      accent3: "#FF7A2E",
      onAccent: "#FFFFFF",
      accentText: "#FF4A55",
    },
    background: "smoke-embers",
    backgroundLabel: "Smoke drifting with sparks rising through it",
  },
  "juke-joint": {
    id: "juke-joint",
    name: "Juke Joint",
    genre: "Blues",
    blurb:
      "Twelve bars, a shuffle, and one note bent just right. The blues teaches feel more than speed.",
    displayFont: "var(--font-dmserif)",
    displayStyle: { fontStyle: "italic", letterSpacing: "-0.01em", lineHeight: 1 },
    palette: {
      bg: "#0A1230",
      surface: "#121B3D",
      ink: "#F3E6CC",
      muted: "#B8AE9C",
      accent: "#E8A33D",
      accent2: "#F3E6CC",
      accent3: "#C9702A",
      onAccent: "#1A1002",
      accentText: "#E8A33D",
    },
    background: "smoke-bokeh",
    backgroundLabel: "Slow smoke and warm out-of-focus bar lights",
  },
  "fuzz-zine": {
    id: "fuzz-zine",
    name: "Fuzz Zine",
    genre: "Indie and alt",
    blurb:
      "Two chords, one great riff, a fuzz pedal on full. Indie proves you don't need much to sound like yourself.",
    displayFont: "var(--font-syne)",
    displayStyle: { fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 0.9 },
    palette: {
      bg: "#0D0D0D",
      surface: "#1A1A1A",
      ink: "#F5F5EF",
      muted: "#ADADA4",
      accent: "#C6FF00",
      accent2: "#FF4FA3",
      accent3: "#C6FF00",
      onAccent: "#0D0D0D",
      accentText: "#C6FF00",
    },
    background: "halftone-glitch",
    backgroundLabel: "Drifting riso halftone dots with glitch slices",
  },
};

export const WORLD_ORDER: WorldId[] = ["bombay-fuzz", "arena", "iron", "juke-joint", "fuzz-zine"];

export function isWorldId(value: string): value is WorldId {
  return value in WORLDS;
}

/** CSS custom properties for a world. Spread into `style` on the world's root. */
export function worldVars(id: WorldId): CSSProperties {
  const w = WORLDS[id];
  const p = w.palette;
  return {
    "--w-bg": p.bg,
    "--w-surface": p.surface,
    "--w-ink": p.ink,
    "--w-muted": p.muted,
    "--w-accent": p.accent,
    "--w-accent-2": p.accent2,
    "--w-accent-3": p.accent3,
    "--w-on-accent": p.onAccent,
    "--w-accent-text": p.accentText,
    "--w-display": w.displayFont,
  } as CSSProperties;
}
