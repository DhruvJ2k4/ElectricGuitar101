// Halve the sample rate (48 kHz -> 24 kHz) with a windowed-sinc low-pass first.
// Pitch work up to ~1.4 kHz does not need more, and it cuts CPU by ~4x.
// Throwaway lab code, not production.

const TAPS = 31;
const KERNEL = (() => {
  const k = new Float32Array(TAPS);
  const fc = 0.22; // cutoff as a fraction of the input rate (just under the new Nyquist, 0.25)
  const mid = (TAPS - 1) / 2;
  let sum = 0;
  for (let i = 0; i < TAPS; i++) {
    const x = i - mid;
    const sinc = x === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * x) / (Math.PI * x);
    const w = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / (TAPS - 1)) + 0.08 * Math.cos((4 * Math.PI * i) / (TAPS - 1));
    k[i] = sinc * w;
    sum += k[i];
  }
  for (let i = 0; i < TAPS; i++) k[i] /= sum;
  return k;
})();

/** Streaming 2:1 decimator. Keeps its own history so chunks can be any length. */
export class Decimator {
  private hist = new Float32Array(TAPS - 1);
  private phase = 0;
  /** Group delay of the filter, in input samples. */
  static readonly delay = (TAPS - 1) / 2;

  process(input: Float32Array): Float32Array {
    const joined = new Float32Array(this.hist.length + input.length);
    joined.set(this.hist);
    joined.set(input, this.hist.length);
    const out: number[] = [];
    let i = this.phase;
    for (; i < input.length; i += 2) {
      let s = 0;
      for (let t = 0; t < TAPS; t++) s += KERNEL[t] * joined[i + t];
      out.push(s);
    }
    this.phase = i - input.length;
    this.hist = joined.slice(joined.length - (TAPS - 1));
    return Float32Array.from(out);
  }
}
