import { PHASES, type Chapter, type Phase } from "../_data/journey";

/**
 * Geometry for the tour route. x is in viewBox units (0…w) and becomes a % of the
 * map's width; y is in CSS pixels. So the route always fills the column's width
 * and only grows downward, on a 343 px phone and a 800 px laptop column alike.
 */

export interface Pt {
  x: number;
  y: number;
}

export interface Stop extends Pt {
  chapter: Chapter;
}

export interface Band {
  phase: Phase;
  y: number;
  h: number;
  /** Which side the venue name sits on: away from where the route enters. */
  labelSide: "left" | "right";
}

export interface RouteLayout {
  w: number;
  h: number;
  origin: Pt;
  stops: Stop[];
  bands: Band[];
  /** segs[i] runs from the previous stop (or the origin) to stops[i]. */
  segs: string[];
  /** Fades into the Arena teaser. */
  tail: string;
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const P = (p: Pt) => `${r1(p.x)} ${r1(p.y)}`;

/** Laptop: one row per venue, the road snakes left-right; rows get taller as venues grow. */
export function wideLayout(): RouteLayout {
  const w = 1000;
  const heights: Record<Phase["venue"], number> = { bedroom: 204, garage: 214, club: 224, stage: 236, arena: 132 };
  const xs: Record<number, number[]> = { 2: [330, 690], 3: [190, 500, 810], 5: [100, 300, 500, 700, 900] };
  const bands: Band[] = [];
  const stops: Stop[] = [];
  const segs: string[] = [];
  let y = 0;
  let origin: Pt = { x: 30, y: 0 };
  let prev: Pt | null = null;
  let wave = 1;

  PHASES.forEach((phase, row) => {
    const h = heights[phase.venue];
    const ltr = row % 2 === 0;
    bands.push({ phase, y, h, labelSide: ltr ? "right" : "left" });
    const cy = y + 96;
    if (row === 0) {
      origin = { x: 34, y: cy };
      prev = origin;
    }
    const n = phase.chapters.length;
    phase.chapters.forEach((chapter, i) => {
      const base = (xs[n] ?? xs[5])[i];
      const pt = { x: ltr ? base : w - base, y: cy };
      const a = prev!;
      if (Math.abs(a.y - pt.y) < 1) {
        // Same row: a gentle road wave between stops.
        const mx = (a.x + pt.x) / 2;
        const k = 22 * wave;
        wave = -wave;
        segs.push(`M${P(a)} C${P({ x: mx, y: a.y + k })} ${P({ x: mx, y: pt.y + k })} ${P(pt)}`);
      } else {
        // New row: U-turn round the edge the last row ended on.
        const edge = ltr ? -30 : w + 30;
        segs.push(`M${P(a)} C${P({ x: edge, y: a.y })} ${P({ x: edge, y: pt.y })} ${P(pt)}`);
      }
      stops.push({ chapter, ...pt });
      prev = pt;
    });
    y += h;
  });

  const last = prev as Pt | null;
  const arena = bands[bands.length - 1];
  const ty = arena.y + 70;
  const edge = -30; // stage row runs right-to-left, so the road turns on the left
  const tail = last ? `M${P(last)} C${P({ x: edge, y: last.y })} ${P({ x: edge, y: ty })} ${P({ x: 260, y: ty })} L${P({ x: 520, y: ty })}` : "";
  return { w, h: y, origin, stops, bands, segs, tail };
}

/**
 * Phone road: leave the stop sideways at its own height, turn one rounded corner,
 * drop into the next stop from above. The labels under each stop stay clear and
 * the road reads as one line, never a fork.
 */
function elbow(a: Pt, b: Pt, r = 36): string {
  if (Math.abs(a.x - b.x) < 1) return `M${P(a)} L${P(b)}`;
  const dir = b.x > a.x ? 1 : -1;
  return `M${P(a)} L${P({ x: b.x - r * dir, y: a.y })} Q${P({ x: b.x, y: a.y })} ${P({ x: b.x, y: a.y + r })} L${P(b)}`;
}

/** Phone: one column, stops alternate left and right, each venue opens with its name. */
export function tallLayout(): RouteLayout {
  const w = 360;
  const L = 96;
  const R = 264;
  const head = 76;
  const step = 168;
  const bands: Band[] = [];
  const stops: Stop[] = [];
  const segs: string[] = [];
  let y = 0;
  let side = 0; // 0 = left
  let origin: Pt = { x: L, y: 0 };
  let prev: Pt | null = null;

  PHASES.forEach((phase, row) => {
    const firstSide = side;
    const top = y;
    let cy = y + head + 44;
    if (row === 0) {
      origin = { x: L, y: y + 8 };
      prev = origin;
      cy += 40;
    }
    phase.chapters.forEach((chapter) => {
      const pt = { x: side === 0 ? L : R, y: cy };
      const a = prev!;
      segs.push(elbow(a, pt));
      stops.push({ chapter, ...pt });
      prev = pt;
      side = 1 - side;
      cy += step;
    });
    const h = phase.later ? head + 96 : cy - step + 108 - top;
    bands.push({ phase, y: top, h, labelSide: firstSide === 0 ? "right" : "left" });
    y += h;
  });

  const last = prev as Pt | null;
  const arena = bands[bands.length - 1];
  const tail = last ? elbow(last, { x: w / 2, y: arena.y + arena.h - 10 }) : "";
  return { w, h: y, origin, stops, bands, segs, tail };
}
