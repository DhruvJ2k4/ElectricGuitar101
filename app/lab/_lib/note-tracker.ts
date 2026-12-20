// Turns the stream of onsets + pitch frames into "notes": one per pick attack,
// with the pitch it settled on and how long that took. Throwaway lab code.

import type { PitchFrame } from "../_dsp/engine";
import type { Onset } from "../_dsp/onset";

export type Alg = "yin" | "mpm";
export type TrackedNote = {
  onsetFrame: number;
  freq: number | null;
  /** ms from the pick attack to a stable pitch (audio time, before display). */
  timeToPitchMs: number | null;
  alg: Alg;
};

export class NoteTracker {
  private current: { onset: number; run: number[]; done: boolean } | null = null;
  constructor(private sr: number, public alg: Alg = "mpm", private onNote: (n: TrackedNote) => void) {}

  feed(onsets: Onset[], pitches: PitchFrame[]) {
    // Process in time order so an onset only sees pitch frames after it.
    const evs: ({ t: number; o: Onset } | { t: number; p: PitchFrame })[] = [
      ...onsets.map((o) => ({ t: o.frame, o })),
      ...pitches.map((p) => ({ t: p.frame, p })),
    ].sort((a, b) => a.t - b.t);
    for (const e of evs) {
      if ("o" in e) {
        this.finish();
        this.current = { onset: e.o.frame, run: [], done: false };
        continue;
      }
      const c = this.current;
      if (!c || c.done) continue;
      const age = (e.p.frame - c.onset) / this.sr;
      if (age > 0.6) { this.finish(); continue; }
      const r = e.p[this.alg];
      if (!r || r.confidence < 0.6) { c.run = []; continue; }
      const last = c.run[c.run.length - 1];
      if (last && Math.abs(1200 * Math.log2(r.freq / last)) > 30) c.run = [];
      c.run.push(r.freq);
      if (c.run.length >= 3) {
        const s = [...c.run].sort((a, b) => a - b);
        c.done = true;
        this.onNote({ onsetFrame: c.onset, freq: s[1], timeToPitchMs: age * 1000, alg: this.alg });
      }
    }
  }

  private finish() {
    const c = this.current;
    if (c && !c.done) this.onNote({ onsetFrame: c.onset, freq: null, timeToPitchMs: null, alg: this.alg });
    this.current = null;
  }
}
