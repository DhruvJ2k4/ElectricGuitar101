// "One take" analysis: the phone plays our band through its speaker and records the
// mic on the same clock. From that one recording this works out how late the mic
// hears the band, how loud room, band and guitar are, and how much of the band can
// be subtracted, because we know exactly what was played.
// Anything that can't be measured comes back as null, never as a guess.
// Runs once after the take, in a worker (app/lab/take/analyse.worker.ts). Throwaway lab code, not production.

import { barSeconds, SECTIONS, sectionSeconds, type SectionId } from "./band-loop";
import { Decimator } from "./decimate";

export type TakeAnalysis = {
  /** Round trip: how late the mic hears the band. null = not confidently measurable (headphones). */
  delayMs: number | null;
  /**
   * Height of the correlation peak over the RMS of the rest of the 0-1 s search range.
   * With no band in the mic, simulated takes gave 4 to 12, a player noodling in time included.
   * A delay is only reported from 20 up, and only if the peak stands alone and both halves
   * of the band section find it.
   */
  delayConfidence: number;
  /** RMS of the quiet section, dBFS. */
  roomDb: number;
  /** RMS of the band section, dBFS. Includes the room, so with headphones it equals roomDb. */
  bandDb: number;
  /** Loud-frame level of the hit in the solo section, room taken off. null = nothing rang out over the room. */
  guitarDb: number | null;
  /** guitarDb minus the loud-frame level of the band section. null without a guitar, or when no band was heard. */
  guitarOverBandDb: number | null;
  /**
   * What subtracting the known band achieves, both measured on a band-only bar the filter
   * never saw (room noise included, so the true cut is a little deeper). null = under 3 dB,
   * or the filter stopped matching while the learner played.
   */
  removal: { bandCutDb: number; guitarOverBandDb: number | null } | null;
  /**
   * Guitar level while the band plays minus guitar level alone. Near 0 = the guitar survives.
   * Strongly negative = the phone turned it down (echo canceller), or it wasn't played.
   * If no guitar is heard over what is left of the band this is an upper bound; null if that bound says nothing.
   */
  guitarKeptDb: number | null;
  /** Largest absolute sample. */
  peak: number;
  /** Percent of samples at 0.99 of full scale or more. */
  clippedPct: number;
};

const MAX_DELAY = 1; // s, twice what we expect: a delay outside the search would show up as a wrong one inside it
const UNKNOWN_DELAY = 0.3; // s, edge left out when the delay isn't known
const MIN_CONFIDENCE = 20;
const HALVES_AGREE = 0.001; // s
const ALONE = 0.7; // the next-highest peak has to stay under this share of the top one
const LO_HZ = 300, HI_HZ = 8000; // what a phone speaker reproduces; also skips mains hum
const FILTER_PRE = 0.002, FILTER_LEN = 0.08; // s, filter span before / in total around the delay
const RIDGE = 1e-5;
const MIN_CUT_DB = 3;
const FRAME = 0.05; // s
const PRESENT_DB = 6; // guitar must ring this far over the room
const SILENT = 1e-9; // power, -90 dBFS: nothing below this is called a guitar
const FLOOR_DB = -120; // reported for digital silence

// ---------- FFT helpers ----------

type Fft = { n: number; cos: Float64Array; sin: Float64Array; rev: Uint32Array };
const plans = new Map<number, Fft>();

function plan(n: number): Fft {
  let p = plans.get(n);
  if (!p) {
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n);
    for (let i = 0; i < n / 2; i++) {
      cos[i] = Math.cos((2 * Math.PI * i) / n);
      sin[i] = -Math.sin((2 * Math.PI * i) / n);
    }
    for (let i = 1; i < n; i++) rev[i] = (rev[i >> 1] >> 1) | (i & 1 ? n >> 1 : 0);
    p = { n, cos, sin, rev };
    plans.set(n, p);
  }
  return p;
}

/** In-place radix-2 FFT. For the inverse, swap re and im and divide by n. */
function fft(re: Float64Array, im: Float64Array) {
  const { n, cos, sin, rev } = plan(re.length);
  for (let i = 0; i < n; i++) {
    const j = rev[i];
    if (j > i) {
      const a = re[i], b = im[i];
      re[i] = re[j]; im[i] = im[j];
      re[j] = a; im[j] = b;
    }
  }
  for (let half = 1, stride = n >> 1; half < n; half <<= 1, stride >>= 1) {
    for (let i = 0; i < n; i += 2 * half) {
      for (let k = 0, a = i, b = i + half; k < half; k++, a++, b++) {
        const c = cos[k * stride], s = sin[k * stride];
        const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti;
        re[a] += tr; im[a] += ti;
      }
    }
  }
}

/** conj(A)B, |A|^2 and |B|^2 summed over blocks, bins 0..n/2. */
type Cross = { n: number; re: Float64Array; im: Float64Array; aa: Float64Array; bb: Float64Array };

/**
 * a[s .. s+len) against b[s+offset .. s+offset+n) for every start s, so the inverse
 * transform holds the plain (not circular) correlation for lags 0 .. n-len.
 */
function crossSpectrum(a: Float32Array, b: Float32Array, starts: number[], len: number, n: number, offset: number): Cross {
  const h = n / 2 + 1;
  const c: Cross = { n, re: new Float64Array(h), im: new Float64Array(h), aa: new Float64Array(h), bb: new Float64Array(h) };
  const x = new Float64Array(n), y = new Float64Array(n);
  for (const s of starts) {
    x.fill(0);
    y.fill(0);
    for (let i = 0; i < len && s + i < a.length; i++) x[i] = a[s + i];
    const from = s + offset;
    for (let i = Math.max(0, -from); i < n && from + i < b.length; i++) y[i] = b[from + i];
    fft(x, y); // two real signals in one transform
    for (let k = 0; k < h; k++) {
      const m = (n - k) & (n - 1);
      const ar = (x[k] + x[m]) / 2, ai = (y[k] - y[m]) / 2;
      const br = (y[k] + y[m]) / 2, bi = (x[m] - x[k]) / 2;
      c.re[k] += ar * br + ai * bi;
      c.im[k] += ar * bi - ai * br;
      c.aa[k] += ar * ar + ai * ai;
      c.bb[k] += br * br + bi * bi;
    }
  }
  return c;
}

/** Real inverse transform of a half spectrum. */
function inverse(re: Float64Array, im: Float64Array, n: number): Float64Array {
  const x = new Float64Array(n), y = new Float64Array(n);
  for (let k = 0; k <= n / 2; k++) {
    x[k] = re[k]; y[k] = im[k];
    if (k && k < n / 2) { x[n - k] = re[k]; y[n - k] = -im[k]; }
  }
  fft(y, x);
  for (let i = 0; i < n; i++) x[i] /= n;
  return x;
}

/** Keeps the phase, evens out the level (SCOT weighting), and drops what a phone speaker can't play. */
function whiten(c: Cross, sr: number) {
  const re = new Float64Array(c.re.length), im = new Float64Array(c.re.length);
  const lo = Math.ceil((LO_HZ * c.n) / sr), hi = Math.floor((HI_HZ * c.n) / sr);
  for (let k = lo; k <= hi; k++) {
    // A recording of pure digital silence still holds rounding errors that match the band.
    if (Math.min(c.aa[k], c.bb[k]) <= 1e-16 * Math.max(c.aa[k], c.bb[k])) continue;
    const w = Math.sqrt(c.aa[k] * c.bb[k]);
    re[k] = c.re[k] / w;
    im[k] = c.im[k] / w;
  }
  return { re, im };
}

// ---------- delay and clock drift ----------

const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/**
 * Generalised cross-correlation of band and recording over the hands-off section, at
 * half rate. The groove repeats itself, so a wrong lag can also line up a little: the
 * peak has to stand alone, and both halves of the section have to find it.
 */
function findDelay(rec: Float32Array, band: Float32Array, sr: number): { lag: number | null; confidence: number } {
  const { start, end } = sectionSeconds("band");
  const from = Math.round(start * sr), to = Math.round((end + MAX_DELAY) * sr);
  if (rec.length < end * sr) return { lag: null, confidence: 0 };
  const x = new Decimator().process(band.subarray(from, to)), y = new Decimator().process(rec.subarray(from, to));
  const rate = sr / 2, maxLag = Math.round(MAX_DELAY * rate);
  const n = 65536, len = n - maxLag, blocks = 6;
  const starts = Array.from({ length: blocks }, (_, i) => Math.round((i * ((end - start) * rate - len)) / (blocks - 1)));
  const early = crossSpectrum(x, y, starts.slice(0, blocks / 2), len, n, 0);
  const late = crossSpectrum(x, y, starts.slice(blocks / 2), len, n, 0);
  const sum = (key: "re" | "im" | "aa" | "bb") => early[key].map((v, k) => v + late[key][k]);
  const search = (c: Cross) => {
    const w = whiten(c, rate);
    const r = inverse(w.re, w.im, n);
    let at = 0;
    // Absolute value: some phones flip the polarity between speaker and mic.
    for (let i = 1; i <= maxLag; i++) if (Math.abs(r[i]) > Math.abs(r[at])) at = i;
    return { r, at };
  };
  const { r, at } = search({ n, re: sum("re"), im: sum("im"), aa: sum("aa"), bb: sum("bb") });
  let e = 0, m = 0, second = 0;
  const near = 0.02 * rate; // the peak's own room reflections don't count against it
  for (let i = 0; i <= maxLag; i++) {
    if (Math.abs(i - at) <= near) continue;
    e += r[i] * r[i];
    m++;
    second = Math.max(second, Math.abs(r[i]));
  }
  const top = Math.abs(r[at]);
  const confidence = e > 0 ? top / Math.sqrt(e / m) : 0;
  const agree = [early, late].every((c) => Math.abs(search(c).at - at) <= HALVES_AGREE * rate);
  return { lag: confidence >= MIN_CONFIDENCE && second < ALONE * top && agree ? at * 2 : null, confidence };
}

const barsOf = (id: SectionId) => {
  const s = SECTIONS.find((x) => x.id === id)!;
  return Array.from({ length: s.endBar - s.startBar }, (_, i) => s.startBar + i);
};
const BAND_BARS = [...barsOf("band"), ...barsOf("play")];

/**
 * How much the mic clock slides against the band, in samples per sample. Each bar's
 * delay is compared with the first bar's; a real clock error is a straight line.
 * 0 if there is none, or the bars don't line up on one (a dropout, say).
 */
function findDrift(rec: Float32Array, band: Float32Array, sr: number, lag: number): number {
  const n = 16384, pad = 512, len = n - 2 * pad, bar = barSeconds * sr;
  const specs = BAND_BARS.map((b) => {
    const starts = [0, 1, 2, 3].map((i) => Math.round(b * bar + (i * (bar - len)) / 3));
    return whiten(crossSpectrum(band, rec, starts, len, n, lag - pad), sr);
  });
  const ref = specs[0];
  const pts: { x: number; y: number }[] = [];
  for (let i = 1; i < specs.length; i++) {
    const s = specs[i];
    const r = inverse(
      s.re.map((v, k) => v * ref.re[k] + s.im[k] * ref.im[k]),
      s.im.map((v, k) => v * ref.re[k] - s.re[k] * ref.im[k]),
      n,
    );
    const at = (j: number) => r[(j + n) % n];
    let best = -pad, e = 0;
    for (let j = -pad; j <= pad; j++) {
      e += at(j) * at(j);
      if (at(j) > at(best)) best = j;
    }
    const a = at(best - 1), c = at(best + 1), p = at(best);
    if (p < 6 * Math.sqrt(e / (2 * pad + 1))) continue;
    pts.push({ x: (BAND_BARS[i] - BAND_BARS[0]) * bar, y: best + (a - c) / (2 * (a - 2 * p + c)) });
  }
  if (pts.length < 3) return 0;
  const slopes: number[] = [];
  pts.forEach((p, i) => pts.slice(i + 1).forEach((q) => slopes.push((q.y - p.y) / (q.x - p.x))));
  const slope = median(slopes);
  const offset = median(pts.map((p) => p.y - slope * p.x));
  const miss = median(pts.map((p) => Math.abs(p.y - slope * p.x - offset)));
  return miss < 5 && Math.abs(slope) * BAND_BARS.length * bar > 0.25 ? slope : 0;
}

/** The band as the mic clock saw it: slid by drift, unchanged at `centre`. Windowed-sinc interpolation. */
function slide(band: Float32Array, drift: number, centre: number): Float32Array {
  const half = 8, chunk = 32; // the fraction moves under 0.01 sample per chunk
  const out = new Float32Array(band.length), k = new Float64Array(2 * half);
  for (let s = 0; s < out.length; s += chunk) {
    const shift = drift * (s + chunk / 2 - centre);
    const whole = Math.floor(-shift), frac = -shift - whole;
    for (let t = 0; t < 2 * half; t++) {
      const d = t - half + 1 - frac;
      k[t] = d === 0 ? 1 : (Math.sin(Math.PI * d) / (Math.PI * d)) * Math.cos((Math.PI * d) / (2 * half)) ** 2;
    }
    for (let i = s; i < Math.min(s + chunk, out.length); i++) {
      let v = 0;
      const from = i + whole - half + 1;
      if (from < 0 || from + 2 * half > band.length) continue;
      for (let t = 0; t < 2 * half; t++) v += k[t] * band[from + t];
      out[i] = v;
    }
  }
  return out;
}

// ---------- removing the band ----------

/** Solves the symmetric Toeplitz system r h = p (Levinson). null if it breaks down. */
function levinson(r: Float64Array, p: Float64Array): Float64Array | null {
  const n = p.length;
  const a = new Float64Array(n), h = new Float64Array(n);
  if (!(r[0] > 0)) return null;
  a[0] = 1;
  h[0] = p[0] / r[0];
  let err = r[0];
  for (let m = 1; m < n; m++) {
    let k = 0, q = p[m];
    for (let i = 0; i < m; i++) { k -= a[i] * r[m - i]; q -= h[i] * r[m - i]; }
    k /= err;
    for (let i = 0, j = m; i <= j; i++, j--) {
      const u = a[i], v = a[j];
      a[i] = u + k * v;
      a[j] = v + k * u;
    }
    err *= 1 - k * k;
    if (!(err > 0)) return null;
    q /= err;
    for (let i = 0; i <= m; i++) h[i] += q * a[m - i];
  }
  return h;
}

/** Least-squares filter from band to recording, using samples from..to of the band. */
function fitPath(rec: Float32Array, band: Float32Array, from: number, to: number, offset: number, taps: number) {
  const n = 16384, len = n - taps;
  const starts: number[] = [];
  for (let s = from; s + len <= to; s += len) starts.push(s);
  const auto = crossSpectrum(band, band, starts, len, n, 0);
  const cross = crossSpectrum(band, rec, starts, len, n, offset);
  const r = inverse(auto.re, auto.im, n).slice(0, taps);
  const p = inverse(cross.re, cross.im, n).slice(0, taps);
  r[0] *= 1 + RIDGE;
  return levinson(r, p);
}

/** out[i] = sum h[k] x[i - offset - k] for i in from..to (0 elsewhere), two blocks per transform. */
function applyPath(x: Float32Array, h: Float64Array, offset: number, length: number, from: number, to: number): Float32Array {
  const n = 16384, hop = n - h.length;
  const out = new Float32Array(length);
  const hr = new Float64Array(n), hi = new Float64Array(n);
  hr.set(h);
  fft(hr, hi);
  const a = new Float64Array(n), b = new Float64Array(n);
  // Block s holds x from s - h.length, so outputs s .. s+hop are free of wrap-around.
  const load = (buf: Float64Array, s: number) => {
    const at = s - h.length - offset;
    for (let i = 0; i < n; i++) buf[i] = at + i >= 0 && at + i < x.length ? x[at + i] : 0;
  };
  for (let s = from; s < Math.min(to, length); s += 2 * hop) {
    load(a, s);
    load(b, s + hop);
    fft(a, b);
    for (let k = 0; k < n; k++) {
      const re = a[k] * hr[k] - b[k] * hi[k];
      b[k] = (a[k] * hi[k] + b[k] * hr[k]) / n;
      a[k] = re / n;
    }
    fft(b, a);
    for (let i = 0; i < hop; i++) {
      if (s + i < length) out[s + i] = a[h.length + i];
      if (s + hop + i < length) out[s + hop + i] = b[h.length + i];
    }
  }
  return out;
}

/**
 * How much of the prediction to subtract in each bar, 0 to 1. Normally 1. Backs off when
 * the prediction stops matching (drift we couldn't follow, an echo canceller turning the
 * band down), so subtracting never adds band. Compared on the first difference, where the
 * band's drums are strong and a low E is weak.
 */
function trust(rec: Float32Array, pred: Float32Array, from: number, to: number): number {
  let rp = 0, pp = 0;
  for (let i = Math.max(1, from); i < Math.min(to, rec.length); i++) {
    const p = pred[i] - pred[i - 1];
    rp += (rec[i] - rec[i - 1]) * p;
    pp += p * p;
  }
  const g = pp > 0 ? rp / pp : 0;
  return g > 0.8 ? 1 : Math.max(0, g);
}

// ---------- levels ----------

const toDb = (power: number) => Math.max(FLOOR_DB, 10 * Math.log10(power + 1e-30));

function meanPower(x: Float32Array, from: number, to: number) {
  const a = Math.max(0, Math.round(from)), b = Math.min(x.length, Math.round(to));
  let e = 0;
  for (let i = a; i < b; i++) e += x[i] * x[i];
  return b > a ? e / (b - a) : 0;
}

/**
 * Loud-frame power: the 90th percentile of 50 ms frames over one bar, in the loudest
 * one-bar window of the stretch. Needs about 250 ms of sound, so a knock doesn't count.
 */
function loudPower(x: Float32Array, sr: number, from: number, to: number): number {
  const f = FRAME * sr, bar = Math.round(barSeconds / FRAME);
  const frames: number[] = [];
  for (let s = from; s + f <= Math.min(to, x.length) + 1; s += f) frames.push(meanPower(x, s, s + f));
  if (frames.length < 10) return 0;
  let best = 0;
  for (let i = 0; i === 0 || i + bar <= frames.length; i++) {
    const w = frames.slice(i, i + bar).sort((a, b) => a - b);
    best = Math.max(best, w[Math.floor(0.9 * w.length)] ?? 0);
  }
  return best;
}

// ---------- the take ----------

export function analyseTake(
  rec: Float32Array,
  band: Float32Array,
  sampleRate: number,
): { analysis: TakeAnalysis; cleaned: Float32Array | null } {
  const sr = sampleRate, bar = barSeconds * sr;
  let peak = 0, clipped = 0;
  for (let i = 0; i < rec.length; i++) {
    const v = Math.abs(rec[i]);
    if (v > peak) peak = v;
    if (v >= 0.99) clipped++;
  }

  const { lag, confidence } = findDelay(rec, band, sr);
  const edge = lag ?? UNKNOWN_DELAY * sr;
  const at = (id: SectionId) => {
    const s = sectionSeconds(id);
    return { start: s.start * sr, end: s.end * sr };
  };
  // An early player can hit just before the mic hears bar 5, so the last band bar ends early.
  const handsOff = at("band").end + (lag ?? 0) - 0.15 * sr;
  const barLoud = (x: Float32Array, id: "band" | "play") =>
    median(
      barsOf(id).map((b) => {
        const to = (b + 1) * bar + edge;
        return loudPower(x, sr, b * bar + edge, id === "band" ? Math.min(to, handsOff) : to);
      }),
    );

  const roomPower = loudPower(rec, sr, 0.1 * sr, at("quiet").end);
  const bandPower = barLoud(rec, "band");
  // Two looks at the solo: the level from just after the band stops, and whether anything
  // still rings half a second later, when the band's last echo has gone.
  const hit = loudPower(rec, sr, at("solo").start + edge + 0.1 * sr, at("solo").end);
  const later = loudPower(rec, sr, at("solo").start + edge + 0.5 * sr, at("solo").end);
  const rang = later > SILENT && later > roomPower * Math.pow(10, PRESENT_DB / 10) && hit > roomPower;
  const guitarDb = rang ? toDb(hit - roomPower) : null;

  let cleaned: Float32Array | null = null;
  let removal: TakeAnalysis["removal"] = null;
  if (lag != null) {
    // Two passes: a bar with a late fill reads a little off the line, less so once most of the drift is gone.
    let drift = 0, known = band;
    for (let pass = 0; pass < 2; pass++) {
      const more = findDrift(rec, known, sr, lag);
      if (!more) break;
      drift += more;
      known = slide(band, drift, (at("band").start + at("band").end) / 2);
    }
    const pre = Math.round(FILTER_PRE * sr), taps = Math.round(FILTER_LEN * sr);
    const heldOut = at("band").end - bar;
    const h = fitPath(rec, known, Math.round(at("band").start), Math.round(heldOut) - taps, lag - pre, taps);
    if (h) {
      // Silent outside the bars the band plays, plus the filter's tail.
      const pred = applyPath(known, h, lag - pre, rec.length, Math.round(at("band").start), Math.round(at("solo").start + edge + 0.2 * sr));
      const left = rec.map((v, i) => v - pred[i]);
      const from = heldOut + edge;
      const bandCutDb = toDb(meanPower(rec, from, handsOff)) - toDb(meanPower(left, from, handsOff));
      const g = BAND_BARS.map((b) => trust(rec, pred, Math.round(b * bar) + lag, Math.round((b + 1) * bar) + lag));
      if (bandCutDb >= MIN_CUT_DB && median(g.slice(barsOf("band").length)) > 0.5) {
        const fade = 0.02 * sr;
        cleaned = left;
        BAND_BARS.forEach((b, i) => {
          const prev = i ? g[i - 1] : g[i];
          if (g[i] === 1 && prev === 1) return;
          const s = Math.round(b * bar) + lag, e = i + 1 < BAND_BARS.length ? s + Math.round(bar) : left.length;
          for (let j = s; j < Math.min(e, left.length); j++) {
            const w = prev + (g[i] - prev) * Math.min(1, (j - s) / fade);
            left[j] = rec[j] - w * pred[j];
          }
        });
        removal = {
          bandCutDb,
          guitarOverBandDb: guitarDb == null ? null : guitarDb - toDb(loudPower(left, sr, from, handsOff)),
        };
      }
    }
  }

  let guitarKeptDb: number | null = null;
  if (guitarDb != null) {
    const x = cleaned ?? rec;
    const under = barLoud(x, "band"), during = barLoud(x, "play");
    if (during > 2 * under) guitarKeptDb = toDb(during - under) - guitarDb;
    else if (toDb(during) - guitarDb < -10) guitarKeptDb = toDb(during) - guitarDb;
  }

  return {
    analysis: {
      delayMs: lag == null ? null : (lag / sr) * 1000,
      delayConfidence: confidence,
      roomDb: toDb(meanPower(rec, 0.1 * sr, at("quiet").end)),
      bandDb: toDb(meanPower(rec, at("band").start + edge, handsOff)),
      guitarDb,
      guitarOverBandDb: guitarDb == null || lag == null ? null : guitarDb - toDb(bandPower),
      removal,
      guitarKeptDb,
      peak,
      clippedPct: rec.length ? (100 * clipped) / rec.length : 0,
    },
    cleaned,
  };
}

/** Straight below the knee, then bends smoothly; the output never passes 0.98. */
const softLimit = (v: number) => {
  const a = Math.abs(v);
  return a <= 0.7 ? v : Math.sign(v) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28));
};

/** Mixes the guitar with the clean band. shiftMs = how much earlier to move the guitar. */
export function mixTake(
  guitar: Float32Array,
  band: Float32Array,
  o: { shiftMs: number; guitarGain: number; bandGain: number; sampleRate: number },
): Float32Array {
  const shift = Math.round((o.shiftMs / 1000) * o.sampleRate);
  const out = new Float32Array(Math.max(band.length, guitar.length - shift));
  for (let i = 0; i < out.length; i++) {
    out[i] = softLimit(o.guitarGain * (guitar[i + shift] ?? 0) + o.bandGain * (band[i] ?? 0));
  }
  return out;
}
