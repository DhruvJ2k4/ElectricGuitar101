// Streaming listening engine for the W1 spike. Feed it mic chunks with their
// absolute frame index; it runs onset detection at full rate and pitch detection
// (YIN and MPM side by side) on a 2:1 decimated copy every `pitchHop` samples.
// The same class runs in the browser and in the offline benchmark, so the
// numbers in the results doc come from the code Dhruv plays into.
// Throwaway lab code, not production.

import { Decimator } from "./decimate";
import { OnsetDetector, type Onset } from "./onset";
import { frameLengthFor, mpm, yin, type PitchResult } from "./pitch";

export type PitchFrame = {
  /** Absolute input frame at the END of the analysis window. */
  frame: number;
  rmsDb: number;
  yin: PitchResult;
  mpm: PitchResult;
  /** ms of CPU spent on this hop (both detectors). */
  cpuMs: number;
};

export type EngineOptions = {
  sampleRate: number;
  minFreq?: number;
  maxFreq?: number;
  /** Pitch analysis hop in input samples (default 256 = 5.3 ms at 48 kHz). */
  pitchHop?: number;
  /** Silence gate: no pitch below this RMS level. */
  gateDb?: number;
};

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

export class ListeningEngine {
  readonly sampleRate: number;
  readonly decRate: number;
  readonly onsets: OnsetDetector;
  private dec = new Decimator();
  private ring: Float32Array;
  private lin: Float32Array;
  private ringPos = 0;
  private ringFill = 0;
  private sinceHop = 0;
  private frameLen: number;
  private opts: Required<Omit<EngineOptions, "sampleRate">>;
  private framesIn = 0;
  /** Optional tap on the 2:1 decimated stream (used by the power-chord check). */
  onDecimated?: (d: Float32Array) => void;
  /** YIN costs as much as McLeod; run it only when the lab compares the two. */
  runYin = true;

  constructor(o: EngineOptions) {
    this.sampleRate = o.sampleRate;
    this.decRate = o.sampleRate / 2;
    this.opts = {
      minFreq: o.minFreq ?? 70,
      maxFreq: o.maxFreq ?? 1400,
      pitchHop: o.pitchHop ?? 256,
      gateDb: o.gateDb ?? -60,
    };
    this.frameLen = frameLengthFor(this.decRate, this.opts.minFreq);
    this.ring = new Float32Array(this.frameLen);
    this.lin = new Float32Array(this.frameLen);
    this.onsets = new OnsetDetector(o.sampleRate);
  }

  /** Length of the pitch window in ms: the floor on how fast a new note can be named. */
  get windowMs() {
    return (this.frameLen / this.decRate) * 1000;
  }

  set gateDb(v: number) {
    this.opts.gateDb = v;
  }

  process(chunk: Float32Array, startFrame?: number): { onsets: Onset[]; pitches: PitchFrame[] } {
    const start = startFrame ?? this.framesIn;
    this.framesIn = start + chunk.length;
    const onsets = this.onsets.process(chunk, start);
    const pitches: PitchFrame[] = [];
    const d = this.dec.process(chunk);
    this.onDecimated?.(d);
    const decHop = this.opts.pitchHop / 2;
    for (let i = 0; i < d.length; i++) {
      this.ring[this.ringPos] = d[i];
      this.ringPos = (this.ringPos + 1) % this.frameLen;
      if (this.ringFill < this.frameLen) this.ringFill++;
      this.sinceHop++;
      if (this.ringFill === this.frameLen && this.sinceHop >= decHop) {
        this.sinceHop = 0;
        // frame index (input rate) of this decimated sample, minus filter delay
        const frame = start + Math.min(chunk.length, (i + 1) * 2) - Decimator.delay;
        pitches.push(this.analyse(frame));
      }
    }
    return { onsets, pitches };
  }

  private analyse(frame: number): PitchFrame {
    const t0 = now();
    // unroll the circular buffer, oldest sample first
    const L = this.frameLen, p = this.ringPos;
    this.lin.set(this.ring.subarray(p), 0);
    this.lin.set(this.ring.subarray(0, p), L - p);
    let e = 0;
    for (let i = 0; i < L; i++) e += this.lin[i] * this.lin[i];
    const rmsDb = 10 * Math.log10(e / this.frameLen + 1e-12);
    let y: PitchResult = null, m: PitchResult = null;
    if (rmsDb > this.opts.gateDb) {
      const o = { sampleRate: this.decRate, minFreq: this.opts.minFreq, maxFreq: this.opts.maxFreq };
      y = this.runYin ? yin(this.lin, o) : null;
      m = mpm(this.lin, o);
    }
    return { frame, rmsDb, yin: y, mpm: m, cpuMs: now() - t0 };
  }
}

/** Median of the last n pitch estimates, for a steady tuner needle. */
export class PitchSmoother {
  private vals: number[] = [];
  constructor(private n = 5) {}
  push(f: number | null) {
    if (f == null) {
      this.vals = [];
      return null;
    }
    // A jump of more than ~a semitone restarts the window (new note).
    const last = this.vals[this.vals.length - 1];
    if (last && Math.abs(1200 * Math.log2(f / last)) > 80) this.vals = [];
    this.vals.push(f);
    if (this.vals.length > this.n) this.vals.shift();
    const s = [...this.vals].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  }
}
