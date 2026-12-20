// Tuner mode for the W1 lab: steadier than the note detector, on purpose.
//
// What Dhruv saw on his phone: the needle jumped left and right. Causes, and the fix for each:
// 1. The note detector uses a 29 ms window so it can name notes fast. A tuner can afford ~85 ms,
//    which averages out the noise of each cycle. -> long window here.
// 2. A plucked string is sharp for the first fraction of a second (the big swing stretches the
//    string, then it settles flat-wards as it decays). -> ignore the first 250 ms after a pluck.
// 3. Raw readings were shown almost as-is (an 80 ms median). -> outlier rejection, then
//    exponential smoothing in cents (log pitch), and the UI damps the needle on top.
// 4. Readings flicked to the octave or a neighbouring string's ring. -> a jump only counts
//    if it holds for several readings in a row.
// Throwaway lab code, not production.

import { mpm } from "./pitch";
import { freqToMidi, midiToFreq, noteName } from "./notes";

export type TunerState = "idle" | "settling" | "reading" | "hold";

export type TunerReading = {
  state: TunerState;
  /** Smoothed pitch (Hz), null when idle. */
  freq: number | null;
  note: string | null;
  midi: number | null;
  /** Smoothed offset from the nearest note, cents. */
  cents: number | null;
  /** In-tune with hysteresis: enters at ±3 ¢ after 300 ms, leaves past ±5 ¢. */
  inTune: boolean;
  /** Latest raw (unsmoothed) reading, for the lab's diagnostics. */
  raw: number | null;
};

export type TunerOptions = {
  sampleRate: number; // rate of the samples fed in (the 2:1 decimated stream, usually 24 kHz)
  windowMs?: number;
  hopMs?: number;
  attackMs?: number;
  tauMs?: number;
  minClarity?: number;
  /** Median over this many accepted readings before the smoothing. */
  medianOf?: number;
};

export class TunerTracker {
  private sr: number;
  private ring: Float32Array;
  private lin: Float32Array;
  private pos = 0;
  private filled = 0;
  private sinceHop = 0;
  private hop: number;
  private t = 0; // samples seen
  private ignoreUntil = 0;
  private smoothCents: number | null = null; // in absolute cents (midi*100)
  private pending: number[] = []; // candidate jump readings
  private lastGood = -Infinity;
  private inTuneSince: number | null = null;
  private inTune = false;
  private lastRaw: number | null = null;
  private tau: number;
  private minClarity: number;
  private attack: number;
  private recent: number[] = [];
  private noteStart = 0;
  private medianOf: number;
  readonly windowMs: number;

  constructor(o: TunerOptions) {
    this.sr = o.sampleRate;
    this.windowMs = o.windowMs ?? 85;
    const n = Math.round((this.windowMs / 1000) * this.sr);
    this.ring = new Float32Array(n);
    this.lin = new Float32Array(n);
    this.hop = Math.round(((o.hopMs ?? 20) / 1000) * this.sr);
    this.attack = Math.round(((o.attackMs ?? 250) / 1000) * this.sr);
    this.tau = ((o.tauMs ?? 60) / 1000) * this.sr;
    this.minClarity = o.minClarity ?? 0.9;
    this.medianOf = o.medianOf ?? 9;
  }

  /** A new pick attack: drop the old note and wait out the sharp start of the new one. */
  pluck() {
    this.ignoreUntil = this.t + this.attack;
    this.noteStart = this.t + this.attack;
    this.pending = [];
    this.recent = [];
  }

  /** Feed samples at the tuner's rate. Returns a reading after each analysis hop, else null. */
  feed(d: Float32Array): TunerReading | null {
    let out: TunerReading | null = null;
    for (let i = 0; i < d.length; i++) {
      this.ring[this.pos] = d[i];
      this.pos = (this.pos + 1) % this.ring.length;
      if (this.filled < this.ring.length) this.filled++;
      this.t++;
      if (++this.sinceHop >= this.hop && this.filled === this.ring.length) {
        this.sinceHop = 0;
        out = this.analyse();
      }
    }
    return out;
  }

  private analyse(): TunerReading {
    const L = this.ring.length;
    this.lin.set(this.ring.subarray(this.pos), 0);
    this.lin.set(this.ring.subarray(0, this.pos), L - this.pos);
    let e = 0;
    for (let i = 0; i < L; i++) e += this.lin[i] * this.lin[i];
    const r = e / L > 1e-8 ? mpm(this.lin, { sampleRate: this.sr, minFreq: 70, maxFreq: 1400 }) : null;
    const good = r && r.confidence >= this.minClarity ? r.freq : null;
    this.lastRaw = good;
    const settling = this.t < this.ignoreUntil;

    if (good && !settling) {
      const c = freqToMidi(good) * 100;
      if (this.smoothCents == null) {
        this.smoothCents = c;
        this.noteStart = this.t;
        this.recent = [c];
      } else if (Math.abs(c - this.smoothCents) > 40) {
        // A big jump only counts once 4 readings in a row agree with each other (~80 ms):
        // a new string, not a flick to the octave or a neighbour's ring.
        this.pending.push(c);
        if (this.pending.length >= 4) {
          const p = [...this.pending].sort((a, b) => a - b);
          if (p[p.length - 1] - p[0] < 40) {
            this.smoothCents = p[Math.floor(p.length / 2)];
            this.recent = [...this.pending];
            this.noteStart = this.t;
            this.inTune = false;
            this.inTuneSince = null;
          }
          this.pending = [];
        }
      } else {
        this.pending = [];
        this.recent.push(c);
        if (this.recent.length > this.medianOf) this.recent.shift();
        const m = [...this.recent].sort((x, y) => x - y)[Math.floor(this.recent.length / 2)];
        // Follow fast while the note is young (it is still settling from the pluck), then calm down.
        const tau = Math.min(this.tau, 0.03 * this.sr + 0.5 * (this.t - this.noteStart));
        const a = 1 - Math.exp(-this.hop / tau);
        this.smoothCents += a * (m - this.smoothCents);
      }
      this.lastGood = this.t;
    }

    const quietFor = this.t - this.lastGood;
    let state: TunerState;
    if (this.smoothCents == null) state = settling ? "settling" : "idle";
    else if (quietFor > 3 * this.sr) {
      this.smoothCents = null;
      this.inTune = false;
      this.inTuneSince = null;
      state = "idle";
    } else if (settling) state = "settling";
    else if (quietFor > 0.3 * this.sr) state = "hold";
    else state = "reading";

    if (this.smoothCents == null) return { state, freq: null, note: null, midi: null, cents: null, inTune: false, raw: this.lastRaw };
    const midi = Math.round(this.smoothCents / 100);
    const cents = this.smoothCents - midi * 100;
    if (state === "reading") {
      if (Math.abs(cents) <= 3) {
        this.inTuneSince ??= this.t;
        if (this.t - this.inTuneSince >= 0.3 * this.sr) this.inTune = true;
      } else {
        this.inTuneSince = null;
        if (Math.abs(cents) > 5) this.inTune = false;
      }
    }
    return {
      state,
      freq: midiToFreq(this.smoothCents / 100),
      note: noteName(midi),
      midi,
      cents,
      inTune: this.inTune,
      raw: this.lastRaw,
    };
  }
}

/**
 * Critically damped needle: follows the target without overshoot or flicker.
 * Call step() each animation frame with the elapsed seconds.
 */
export class Needle {
  x = 0;
  v = 0;
  constructor(private omega = 10) {}
  step(target: number, dt: number) {
    const w = this.omega;
    const d = Math.min(dt, 0.05);
    const a = w * w * (target - this.x) - 2 * w * this.v;
    this.v += a * d;
    this.x += this.v * d;
    return this.x;
  }
}
