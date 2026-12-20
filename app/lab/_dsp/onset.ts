// Pick-attack (onset) detector for the W1 spike. Works on the full-rate signal in
// 128-sample hops (2.7 ms at 48 kHz) so timing feedback is not held back by the
// longer pitch window. Uses the energy of the first difference (a cheap high-
// frequency emphasis: pick attacks are broadband, sustain and hum are not).
// Throwaway lab code, not production.

export type Onset = { frame: number; strengthDb: number };

export class OnsetDetector {
  readonly hop: number;
  private pending: number[] = [];
  private pendingStart = 0;
  private prev = 0;
  private history: number[] = []; // recent hop energies (linear)
  private lastOnset = -Infinity;
  /** Noise floor in dB of first-difference energy per hop; set by calibration. */
  noiseDb = -90;

  constructor(
    private sampleRate: number,
    opts: { hop?: number; riseDb?: number; minGapMs?: number; aboveNoiseDb?: number } = {},
  ) {
    this.hop = opts.hop ?? 128;
    this.riseDb = opts.riseDb ?? 9;
    this.minGap = ((opts.minGapMs ?? 70) / 1000) * sampleRate;
    this.aboveNoiseDb = opts.aboveNoiseDb ?? 15;
  }
  private riseDb: number;
  private minGap: number;
  private aboveNoiseDb: number;
  /** Hops of history to compare against (~20 ms). */
  private get lookback() {
    return Math.max(4, Math.round((0.02 * this.sampleRate) / this.hop));
  }

  /** Feed samples; startFrame is the absolute frame index of input[0]. */
  process(input: Float32Array, startFrame: number): Onset[] {
    if (!this.pending.length) this.pendingStart = startFrame;
    for (let i = 0; i < input.length; i++) this.pending.push(input[i]);
    const found: Onset[] = [];
    while (this.pending.length >= this.hop) {
      const hopStart = this.pendingStart;
      const hopBuf = this.pending.splice(0, this.hop);
      this.pendingStart += this.hop;
      let e = 0, peak = 0;
      const diffs = new Float32Array(this.hop);
      for (let i = 0; i < this.hop; i++) {
        const d = hopBuf[i] - this.prev;
        this.prev = hopBuf[i];
        diffs[i] = Math.abs(d);
        e += d * d;
        if (diffs[i] > peak) peak = diffs[i];
      }
      e /= this.hop;
      const eDb = 10 * Math.log10(e + 1e-12);
      const ref = this.history.length
        ? this.history.reduce((a, b) => a + b, 0) / this.history.length
        : 1e-12;
      const refDb = 10 * Math.log10(ref + 1e-12);
      const isOnset =
        eDb - refDb > this.riseDb &&
        eDb > this.noiseDb + this.aboveNoiseDb &&
        hopStart - this.lastOnset > this.minGap;
      if (isOnset) {
        // Refine inside the hop: first sample reaching half the hop's peak.
        let k = 0;
        while (k < this.hop - 1 && diffs[k] < 0.5 * peak) k++;
        const frame = hopStart + k;
        this.lastOnset = frame;
        found.push({ frame, strengthDb: eDb - refDb });
      }
      this.history.push(e);
      if (this.history.length > this.lookback) this.history.shift();
    }
    return found;
  }

  /** Call during silence: sets noiseDb from the given first-difference energies. */
  calibrate(samples: Float32Array) {
    let e = 0;
    for (let i = 1; i < samples.length; i++) {
      const d = samples[i] - samples[i - 1];
      e += d * d;
    }
    this.noiseDb = 10 * Math.log10(e / Math.max(1, samples.length - 1) + 1e-12);
  }
}
