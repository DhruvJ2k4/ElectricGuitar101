// Power-chord check for the W1 spike. Pitch trackers report root+fifth as the
// octave below the root (their common period), so instead we measure energy at
// the exact partials each candidate root implies (Goertzel), and separately ask
// "is the fifth's own fundamental there?" so a muted 5th string gets caught.
// Throwaway lab code, not production.

import { midiToFreq, noteName } from "./notes";

function goertzelMag(x: Float32Array, win: Float32Array, f: number, sr: number) {
  const w = (2 * Math.PI * f) / sr;
  const c = 2 * Math.cos(w);
  let s1 = 0, s2 = 0;
  for (let i = 0; i < x.length; i++) {
    const s0 = x[i] * win[i] + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)) / x.length;
}

const winCache = new Map<number, Float32Array>();
function hann(n: number) {
  let w = winCache.get(n);
  if (!w) {
    w = new Float32Array(n);
    for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    winCache.set(n, w);
  }
  return w;
}

/** Peak magnitude within ±20 cents of f (tolerates a slightly out-of-tune guitar). */
function band(x: Float32Array, win: Float32Array, f: number, sr: number) {
  return Math.max(
    goertzelMag(x, win, f * 0.9885, sr),
    goertzelMag(x, win, f, sr),
    goertzelMag(x, win, f * 1.0116, sr),
  );
}

export type PowerChordResult = {
  root: string;
  rootMidi: number;
  /** Fifth fundamental relative to root fundamental, dB. Very low = fifth missing. */
  fifthDb: number;
  /** Best score minus runner-up, in dB: how sure we are of the root. */
  marginDb: number;
  hasFifth: boolean;
  /** False when two roots score within 3 dB: show "not sure" rather than guess. */
  sure: boolean;
};

/**
 * Candidate roots: E2 (40) up to E3 (52) covers 6th- and 5th-string power chords
 * in the first 7 frets. Wider ranges are a later job.
 */
export function detectPowerChord(
  x: Float32Array,
  sr: number,
  minMidi = 40,
  maxMidi = 52,
): PowerChordResult | null {
  const win = hann(x.length);
  let rms = 0;
  for (let i = 0; i < x.length; i++) rms += x[i] * x[i];
  if (Math.sqrt(rms / x.length) < 1e-4) return null;
  const db = (m: number) => 20 * Math.log10(m + 1e-9);
  const evalRoot = (midi: number) => {
    const r = midiToFreq(midi);
    const root = [1, 2, 3, 4].map((h) => db(band(x, win, r * h, sr)));
    const fifth = [1.5, 4.5].map((h) => db(band(x, win, r * h, sr)));
    // Mean log level of the partials this root implies: a missing partial drags it down,
    // which is what rejects the octave-below and the fifth-as-root candidates.
    const score = [...root, ...fifth].reduce((a, b) => a + b, 0) / 6;
    return { midi, score, rootDb: root[0], fifthDb: fifth[0] - root[0], loudest: Math.max(...root, ...fifth) };
  };
  // A root only counts if its own fundamental is actually sounding.
  const scores = [] as ReturnType<typeof evalRoot>[];
  for (let midi = minMidi; midi <= maxMidi; midi++) {
    const c = evalRoot(midi);
    if (c.rootDb > c.loudest - 18) scores.push(c);
  }
  if (!scores.length) return null;
  scores.sort((a, b) => b.score - a.score);
  let best = scores[0];
  const marginDb = best.score - (scores[1]?.score ?? -120);
  // A single low note looks exactly like a power chord an octave up (its 2nd, 3rd,
  // 4th and 6th harmonics). If the octave below is sounding, that is the real bass.
  if (best.midi - 12 >= minMidi) {
    const below = evalRoot(best.midi - 12);
    if (below.rootDb > best.rootDb - 12) best = below;
  }
  return {
    root: noteName(best.midi),
    rootMidi: best.midi,
    fifthDb: best.fifthDb,
    marginDb,
    // A "fifth" far louder than the root means the root isn't really there.
    hasFifth: best.fifthDb > -18 && best.fifthDb < 12,
    sure: marginDb >= 3,
  };
}
