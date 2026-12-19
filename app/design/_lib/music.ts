const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export function noteName(freq: number): string {
  const midi = Math.round(69 + 12 * Math.log2(freq / 440));
  return `${NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

/**
 * 12-TET fret position as a fraction of scale length from the nut:
 * fret n sits at scale × (1 − 2^(−n/12)).
 */
export function fretFraction(n: number): number {
  return 1 - Math.pow(2, -n / 12);
}

/** Deterministic PRNG for decorative layouts (no Math.random during render). */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Round SVG coordinates so server and client markup match exactly. */
export function r2(n: number): number {
  return Math.round(n * 100) / 100;
}
