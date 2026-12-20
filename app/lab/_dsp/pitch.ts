// Two time-domain pitch detectors for the W1 spike: YIN and McLeod (MPM).
// Both work on a mono frame and return f0 in Hz plus a 0..1 confidence.
// Throwaway lab code, not production.

export type PitchResult = { freq: number; confidence: number } | null;

export type PitchOptions = { sampleRate: number; minFreq?: number; maxFreq?: number };

function parabolic(arr: Float32Array, i: number): number {
  if (i <= 0 || i >= arr.length - 1) return i;
  const a = arr[i - 1], b = arr[i], c = arr[i + 1];
  const d = a - 2 * b + c;
  return d === 0 ? i : i + (a - c) / (2 * d);
}

/** Frame length each detector needs for a given lowest note: two periods of minFreq. */
export function frameLengthFor(sampleRate: number, minFreq = 70) {
  return 2 * Math.ceil(sampleRate / minFreq);
}

const scratch = new Map<number, Float32Array>();
function buf(n: number) {
  let b = scratch.get(n);
  if (!b) scratch.set(n, (b = new Float32Array(n)));
  return b;
}

/** YIN (de Cheveigné & Kawahara 2002), steps 1-5. */
export function yin(frame: Float32Array, opts: PitchOptions, threshold = 0.12): PitchResult {
  const { sampleRate: sr, minFreq = 70, maxFreq = 1400 } = opts;
  const tauMax = Math.min(Math.floor(sr / minFreq), Math.floor(frame.length / 2));
  const tauMin = Math.max(2, Math.floor(sr / maxFreq));
  const W = frame.length - tauMax;
  const d = buf(tauMax + 1);
  d[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    let s = 0;
    for (let j = 0; j < W; j++) {
      const diff = frame[j] - frame[j + tau];
      s += diff * diff;
    }
    running += s;
    d[tau] = running === 0 ? 1 : (s * tau) / running; // cumulative mean normalised difference
  }
  let tau = -1;
  for (let t = tauMin; t < tauMax; t++) {
    if (d[t] < threshold) {
      while (t + 1 < tauMax && d[t + 1] < d[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) {
    // No dip under the threshold: take the global minimum but report low confidence.
    let best = tauMin;
    for (let t = tauMin; t < tauMax; t++) if (d[t] < d[best]) best = t;
    if (d[best] > 0.35) return null;
    tau = best;
  }
  const refined = parabolic(d, tau);
  return { freq: sr / refined, confidence: Math.max(0, Math.min(1, 1 - d[tau])) };
}

/** McLeod Pitch Method (McLeod & Wyvill 2005): NSDF with key-maximum picking. */
export function mpm(frame: Float32Array, opts: PitchOptions, k = 0.9): PitchResult {
  const { sampleRate: sr, minFreq = 70, maxFreq = 1400 } = opts;
  const N = frame.length;
  const tauMax = Math.min(Math.floor(sr / minFreq), N - 1);
  const tauMin = Math.max(2, Math.floor(sr / maxFreq));
  const n = buf(tauMax + 2);
  // m(tau) can be updated incrementally from m(tau-1).
  let m = 0;
  for (let j = 0; j < N; j++) m += 2 * frame[j] * frame[j];
  for (let tau = 0; tau <= tauMax + 1 && tau < N; tau++) {
    let r = 0;
    for (let j = 0; j < N - tau; j++) r += frame[j] * frame[j + tau];
    n[tau] = m > 0 ? (2 * r) / m : 0;
    // remove the samples that drop out of the next lag's window
    const a = frame[N - 1 - tau], b = frame[tau];
    m -= a * a + b * b;
  }
  // Key maxima: highest point of each positive lobe after the first negative zero crossing.
  const peaks: number[] = [];
  let t = 1;
  while (t < tauMax && n[t] > 0) t++;
  let inLobe = false, best = -1;
  for (; t <= tauMax; t++) {
    if (n[t] > 0) {
      if (!inLobe) { inLobe = true; best = t; }
      else if (n[t] > n[best]) best = t;
    } else if (inLobe) {
      inLobe = false;
      peaks.push(best);
    }
  }
  if (inLobe && best > 0 && best < tauMax) peaks.push(best);
  const valid = peaks.filter((p) => p >= tauMin);
  if (!valid.length) return null;
  let highest = 0;
  for (const p of valid) highest = Math.max(highest, n[p]);
  if (highest < 0.5) return null;
  const chosen = valid.find((p) => n[p] >= k * highest)!;
  const refined = parabolic(n, chosen);
  return { freq: sr / refined, confidence: Math.max(0, Math.min(1, n[chosen])) };
}
