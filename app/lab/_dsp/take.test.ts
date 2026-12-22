// Simulated takes: our band through a pretend phone speaker, room and mic, plus a
// synthetic guitar and room noise, every part known so the results can be checked
// against the truth. Proves the maths, not a real phone in a real room.
import { describe, expect, it, vi } from "vitest";
import { barSeconds, renderBand, sectionSeconds } from "./band-loop";
import { synthGuitar, type Pluck } from "./synth";
import { analyseTake, mixTake } from "./take";

vi.setConfig({ testTimeout: 30000 });

const E2 = 82.41;
const gainOf = (db: number) => Math.pow(10, db / 20);
const scaled = (x: Float32Array, db: number) => x.map((v) => v * gainOf(db));
const mix = (...xs: Float32Array[]) => {
  const out = Float32Array.from(xs[0]);
  for (const x of xs.slice(1)) for (let i = 0; i < out.length; i++) out[i] += x[i];
  return out;
};

function power(x: Float32Array, fromS: number, toS: number, sr: number) {
  const a = Math.round(fromS * sr), b = Math.min(x.length, Math.round(toS * sr));
  let e = 0;
  for (let i = a; i < b; i++) e += x[i] * x[i];
  return e / (b - a);
}
const dbOf = (p: number) => 10 * Math.log10(p + 1e-30);

function noise(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

function cached<A extends unknown[], T>(make: (...a: A) => T) {
  const m = new Map<string, T>();
  return (...a: A) => {
    const key = JSON.stringify(a);
    if (!m.has(key)) m.set(key, make(...a));
    return m.get(key)!;
  };
}
const bandAt = cached(renderBand);

function biquad(x: Float32Array, sr: number, type: "low" | "high", f: number) {
  const w = (2 * Math.PI * f) / sr, al = Math.sin(w) / Math.SQRT2, c = Math.cos(w);
  const b1 = type === "low" ? 1 - c : -(1 + c), b0 = Math.abs(b1) / 2;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    const y = (b0 * v + b1 * x1 + b0 * x2 + 2 * c * y1 - (1 - al) * y2) / (1 + al);
    x2 = x1; x1 = v; y2 = y1; y1 = y;
    x[i] = y;
  }
}

type Path = { delayMs: number; db?: number; drive?: number; driftPpm?: number };

/** The band as the mic hears it: delayed, driven, 250 Hz-8 kHz, room reflections (RT60 0.35 s, 12 dB under the direct sound). */
const bleedOf = cached((sr: number, o: Path): Float32Array => {
  const band = bandAt(sr), n = band.length, d = (o.delayMs / 1000) * sr;
  const drive = o.drive ?? 0, H = 16;
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const pos = i - d - (o.driftPpm ?? 0) * 1e-6 * i, k0 = Math.floor(pos), fr = pos - k0;
    if (k0 < H || k0 + H >= n) continue;
    let v = 0;
    if (fr < 1e-9) v = band[k0];
    else for (let t = 1 - H; t <= H; t++) {
      const u = t - fr;
      v += band[k0 + t] * (Math.sin(Math.PI * u) / (Math.PI * u)) * (0.5 + 0.5 * Math.cos((Math.PI * u) / H));
    }
    x[i] = drive ? Math.tanh(drive * v) / drive : v;
  }
  biquad(x, sr, "high", 250);
  biquad(x, sr, "high", 250);
  biquad(x, sr, "low", 8000);
  const y = Float32Array.from(x), r = noise(5), taps: [number, number][] = [];
  for (let k = 0; k < 80; k++) {
    const t = 0.002 + ((k + 0.5 + 0.45 * r()) / 80) * 0.25;
    taps.push([Math.round(t * sr), Math.sign(r()) * Math.pow(10, (-3 * t) / 0.35)]);
  }
  const norm = gainOf(-12) / Math.sqrt(taps.reduce((e, t) => e + t[1] * t[1], 0));
  for (const [at, a] of taps) for (let i = at; i < n; i++) y[i] += a * norm * x[i - at];
  const { start, end } = sectionSeconds("band");
  return scaled(y, (o.db ?? -30) - dbOf(power(y, start + o.delayMs / 1000, end, sr)));
});

/** Low E on every bar of "play" (a bit early or late, like a person) and one hit in "solo". */
const guitarAt = cached((sr: number) => {
  const human = [0.01, -0.02, 0.03, 0, -0.03, 0.02];
  const plucks: Pluck[] = human.map((late, i) => ({ freq: E2, at: (5 + i) * barSeconds + late, dur: barSeconds, fundamental: 0.4 }));
  plucks.push({ freq: E2, at: 11 * barSeconds + 0.4, dur: 4.3, fundamental: 0.4 });
  return synthGuitar(plucks, { seconds: 13 * barSeconds, sampleRate: sr, gain: 4 });
});
const late = (x: Float32Array, ms: number, sr: number) => {
  const d = Math.round((ms / 1000) * sr), out = new Float32Array(x.length);
  out.set(x.subarray(0, x.length - d), d);
  return out;
};

/** Low-heavy room noise at a given RMS. */
const roomOf = cached((sr: number, db: number = -60, seed: number = 1) => {
  const r = noise(seed * 7919), out = new Float32Array(bandAt(sr).length);
  let p = 0;
  for (let i = 0; i < out.length; i++) out[i] = (p = 0.98 * p + 0.2 * r()) + 0.4 * r();
  return scaled(out, db - dbOf(power(out, 0, 31, sr)));
});

/** How many dB less band each bar of "play" has than the raw recording, against the truth. */
function trueCuts(cleaned: Float32Array, bleed: Float32Array, rest: Float32Array, delayMs: number, sr: number) {
  const left = cleaned.map((v, i) => v - rest[i]);
  return [5, 6, 7, 8, 9, 10].map((b) => {
    const from = b * barSeconds + delayMs / 1000, to = from + barSeconds;
    return dbOf(power(bleed, from, to, sr)) - dbOf(power(left, from, to, sr));
  });
}

describe.each([
  [40, 44100],
  [120, 48000],
  [300, 44100],
  [300, 48000],
])("a take with %i ms round trip at %i Hz", (delayMs, sr) => {
  const bleed = bleedOf(sr, { delayMs, drive: 1 }), guitar = late(guitarAt(sr), delayMs, sr), room = roomOf(sr);
  const { analysis: a, cleaned } = analyseTake(mix(bleed, guitar, room), bandAt(sr), sr);

  it("finds the delay within 2 ms", () => {
    expect(Math.abs(a.delayMs! - delayMs)).toBeLessThan(2);
    expect(a.delayConfidence).toBeGreaterThan(100);
  });

  it("reads room and band level within 1.5 dB", () => {
    expect(Math.abs(a.roomDb + 60)).toBeLessThan(1.5);
    expect(Math.abs(a.bandDb + 30)).toBeLessThan(1.5);
    expect(a.clippedPct).toBe(0);
  });

  it("cuts the band by 15 dB or more and leaves the guitar alone", () => {
    expect(a.removal!.bandCutDb).toBeGreaterThan(15);
    expect(a.removal!.guitarOverBandDb! - a.guitarOverBandDb!).toBeGreaterThan(15);
    for (const cut of trueCuts(cleaned!, bleed, mix(guitar, room), delayMs, sr)) expect(cut).toBeGreaterThan(15);
    for (const id of ["play", "solo"] as const) {
      const { start, end } = sectionSeconds(id);
      expect(Math.abs(dbOf(power(cleaned!, start + 0.5, end, sr)) - dbOf(power(guitar, start + 0.5, end, sr)))).toBeLessThan(1.5);
    }
    expect(Math.abs(a.guitarKeptDb!)).toBeLessThan(1.5);
  });
});

describe("levels", () => {
  const sr = 48000, room = roomOf(sr), bleed = bleedOf(sr, { delayMs: 120, drive: 1 });

  it("reads a steady -20 dBFS note in the solo as -20 dBFS", () => {
    const note = new Float32Array(room.length);
    for (let i = Math.round(27.2 * sr); i < 30.5 * sr; i++) note[i] = gainOf(-20) * Math.SQRT2 * Math.sin((2 * Math.PI * E2 * i) / sr);
    const { analysis: a } = analyseTake(mix(bleed, note, room), bandAt(sr), sr);
    expect(Math.abs(a.guitarDb! + 20)).toBeLessThan(1.5);
  });

  it("doesn't call the band's echo or a knock a guitar", () => {
    const r = noise(4), knock = new Float32Array(room.length);
    for (let i = 0; i < 4000; i++) knock[28 * sr + i] = 0.5 * r() * Math.exp(-i / 800);
    const { analysis: a } = analyseTake(mix(bleed, knock, room), bandAt(sr), sr);
    expect(a.delayMs).not.toBeNull();
    expect([a.guitarDb, a.guitarOverBandDb, a.removal!.guitarOverBandDb, a.guitarKeptDb]).toEqual([null, null, null, null]);
  });

  it("counts clipping", () => {
    const { analysis: a } = analyseTake(scaled(bandAt(sr), 6).map((v) => Math.max(-1, Math.min(1, v))), bandAt(sr), sr);
    expect(a.peak).toBe(1);
    expect(a.clippedPct).toBeGreaterThan(0);
  });
});

describe("nothing to measure", () => {
  const sr = 48000;

  it.each([1, 2, 3, 4, 5, 6])("headphones, seed %i: no delay, no removal", (seed) => {
    const withGuitar = seed % 2 === 0, room = roomOf(sr, -60, seed);
    const rec = withGuitar ? mix(room, late(guitarAt(sr), 120, sr)) : room;
    const { analysis: a, cleaned } = analyseTake(rec, bandAt(sr), sr);
    expect([a.delayMs, a.removal, cleaned]).toEqual([null, null, null]);
    expect(Math.abs(a.bandDb - a.roomDb)).toBeLessThan(1);
    if (withGuitar) expect(Math.abs(a.guitarKeptDb!)).toBeLessThan(1.5);
    else expect(a.guitarDb).toBeNull();
  });

  // Seed 84 plays like a machine and fooled a looser confidence limit.
  it.each([84, 30, 7])("headphones, player noodling in time with the band, seed %i: no delay", (seed) => {
    const r = noise(seed * 31), offset = 0.05 + 0.1 * Math.abs(r());
    const plucks = Array.from({ length: 32 }, (_, e) => ({
      freq: E2, at: 2.4 + e * 0.3 + offset + (seed % 3 ? 0.015 * r() : 0), dur: 0.3,
    }));
    const riff = new Float32Array(bandAt(sr).length);
    riff.set(synthGuitar(plucks, { seconds: 12, sampleRate: sr, gain: seed % 4 ? 0 : 20, seed }));
    expect(analyseTake(mix(riff, roomOf(sr, -60, seed)), bandAt(sr), sr).analysis.delayMs).toBeNull();
  });

  // The groove repeats every beat, so a late enough delay could pass for a short one.
  it("a longer delay than expected is found up to 1 s, and null beyond", () => {
    const delayOf = (delayMs: number) => analyseTake(mix(bleedOf(sr, { delayMs }), roomOf(sr)), bandAt(sr), sr).analysis.delayMs;
    expect(Math.abs(delayOf(650)! - 650)).toBeLessThan(2);
    expect(delayOf(1100)).toBeNull();
  });

  it.each([
    ["digital silence", new Float32Array(Math.round(31.2 * sr))],
    ["an empty recording", new Float32Array(0)],
    ["a take cut off after 9 s", roomOf(sr).subarray(0, 9 * sr)],
  ])("%s gives nulls and no NaN", (_name, rec) => {
    const { analysis: a, cleaned } = analyseTake(rec, bandAt(sr), sr);
    expect([a.delayMs, a.guitarDb, a.guitarOverBandDb, a.removal, a.guitarKeptDb, cleaned]).toEqual(Array(6).fill(null));
    for (const v of [a.delayConfidence, a.roomDb, a.bandDb, a.peak, a.clippedPct]) expect(Number.isFinite(v)).toBe(true);
  });
});

describe("when the phone misbehaves", () => {
  const sr = 48000, delayMs = 120, room = roomOf(sr), guitar = late(guitarAt(sr), delayMs, sr);

  it.each([20, 100, -100])("follows a mic clock running %i ppm off", (driftPpm) => {
    const bleed = bleedOf(sr, { delayMs, driftPpm, drive: 1 });
    const { analysis: a, cleaned } = analyseTake(mix(bleed, guitar, room), bandAt(sr), sr);
    expect(Math.abs(a.delayMs! - delayMs)).toBeLessThan(2);
    expect(a.removal!.bandCutDb).toBeGreaterThan(12);
    for (const cut of trueCuts(cleaned!, bleed, mix(guitar, room), delayMs, sr)) expect(cut).toBeGreaterThan(12);
  });

  it("a dropout it can't follow never leaves more band than the raw take", () => {
    const whole = bleedOf(sr, { delayMs, drive: 1 }), bleed = new Float32Array(whole.length);
    const at = 21 * sr; // 10 ms go missing late in "play"
    bleed.set(whole.subarray(0, at));
    bleed.set(whole.subarray(at + 480), at);
    const { cleaned } = analyseTake(mix(bleed, guitar, room), bandAt(sr), sr);
    const cuts = trueCuts(cleaned!, bleed, mix(guitar, room), delayMs, sr);
    expect(cuts[0]).toBeGreaterThan(15);
    for (const cut of cuts) expect(cut).toBeGreaterThan(-0.2);
  });

  it("claims nothing if the filter stops matching for most of the playing", () => {
    const whole = bleedOf(sr, { delayMs, drive: 1 }), bleed = new Float32Array(whole.length);
    bleed.set(whole.subarray(0, 13 * sr));
    bleed.set(whole.subarray(13 * sr + 480), 13 * sr);
    const { analysis: a, cleaned } = analyseTake(mix(bleed, guitar, room), bandAt(sr), sr);
    expect([a.removal, cleaned]).toEqual([null, null]);
  });

  it.each([0, 15])("an echo canceller cutting the guitar %i dB under the band shows", (cut) => {
    const ducked = guitar.map((v, i) => (i < 26.5 * sr ? v * gainOf(-cut) : v));
    const { analysis: a } = analyseTake(mix(bleedOf(sr, { delayMs, drive: 1 }), ducked, room), bandAt(sr), sr);
    expect(Math.abs(a.guitarKeptDb! + cut)).toBeLessThan(1.5);
  });
});

describe("mixTake", () => {
  const sr = 48000;

  it("moves the guitar earlier to the exact sample", () => {
    const guitar = new Float32Array(1000), band = new Float32Array(1000);
    guitar[600] = 0.5;
    band[100] = 0.25;
    const out = mixTake(guitar, band, { shiftMs: (480 / sr) * 1000, guitarGain: 1, bandGain: 2, sampleRate: sr });
    expect(out.length).toBe(1000);
    expect(out[120]).toBeCloseTo(0.5);
    expect(out[100]).toBeCloseTo(0.5);
    expect(out.filter((v) => v !== 0).length).toBe(2);
  });

  it("lines a real delay back up with the band", () => {
    const out = mixTake(late(bandAt(sr), 120, sr), bandAt(sr), { shiftMs: 120, guitarGain: 0.4, bandGain: -0.4, sampleRate: sr });
    expect(power(out, 0, 30, sr)).toBeLessThan(1e-12);
  });

  it("never passes 1, however hot", () => {
    const hot = mixTake(scaled(bandAt(sr), 20), bandAt(sr), { shiftMs: 0, guitarGain: 4, bandGain: 4, sampleRate: sr });
    expect(hot.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThanOrEqual(1);
  });
});
