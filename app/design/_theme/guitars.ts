import type { CSSProperties } from "react";

/**
 * Guitar-type accents, picked in onboarding. They colour the avatar, the guitar
 * on the Rig screen and the progress rings, so the app wears the learner's guitar.
 */
export type GuitarType = "s-style" | "t-style" | "lp-style" | "superstrat";

export interface GuitarAccent {
  id: GuitarType;
  /** Short name used on switches. */
  short: string;
  name: string;
  finish: string;
  /** Solid accent for UI (rings, chips, focus on Today/You). AA on the core base. */
  accent: string;
  /** Second colour (sunburst red, neon pink). Decorative. */
  accent2: string;
  /** Body finish stops, centre to edge, for the guitar SVG and rings. */
  finishStops: string[];
  pickups: "SSS" | "SS" | "HH" | "HSH";
  selector: 3 | 5;
}

export const GUITARS: Record<GuitarType, GuitarAccent> = {
  "s-style": {
    id: "s-style",
    short: "S",
    name: "S-style",
    finish: "Sunburst",
    accent: "#F5A524",
    accent2: "#D9381E",
    finishStops: ["#F7C04A", "#E0782A", "#B3261A", "#1C0B06"],
    pickups: "SSS",
    selector: 5,
  },
  "t-style": {
    id: "t-style",
    short: "T",
    name: "T-style",
    finish: "Butterscotch",
    accent: "#E3B04B",
    accent2: "#F3DDA0",
    finishStops: ["#F0CB72", "#E3B04B", "#B9862C", "#6E4A14"],
    pickups: "SS",
    selector: 3,
  },
  "lp-style": {
    id: "lp-style",
    short: "LP",
    name: "LP-style",
    finish: "Goldtop",
    accent: "#C9A227",
    accent2: "#F1DA82",
    finishStops: ["#F1DA82", "#D6B444", "#A98320", "#5E460C"],
    pickups: "HH",
    selector: 3,
  },
  superstrat: {
    id: "superstrat",
    short: "SS",
    name: "Superstrat",
    finish: "Neon",
    accent: "#00F0FF",
    accent2: "#FF2E88",
    finishStops: ["#7DF8FF", "#00F0FF", "#00A9C0", "#003A44"],
    // Two humbuckers, 3-way (neck, both, bridge), per the art prompt and photo.
    pickups: "HH",
    selector: 3,
  },
};

export const GUITAR_ORDER: GuitarType[] = ["s-style", "t-style", "lp-style", "superstrat"];

/** The sample learner in this preview plays an S-style in sunburst. */
export const SAMPLE_GUITAR: GuitarType = "s-style";

export function guitarVars(id: GuitarType): CSSProperties {
  const g = GUITARS[id];
  return {
    "--g-accent": g.accent,
    "--g-accent-2": g.accent2,
    "--g-finish-1": g.finishStops[0],
    "--g-finish-2": g.finishStops[1],
    "--g-finish-3": g.finishStops[2],
    "--g-finish-4": g.finishStops[3],
  } as CSSProperties;
}
