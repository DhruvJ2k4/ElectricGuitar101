// Real-guitar check for the W1 spike: runs our detectors and the open-source
// pitchy library on GuitarSet (CC BY 4.0, real players, pitch labelled from a
// hexaphonic pickup). Skipped in normal runs. Needs the dataset on disk:
//   GUITARSET=/path/with/audio_mono-pickup_mix,audio_mono-mic,truth.json \
//   EVAL=1 npx vitest run app/lab/_dsp/realguitar.test.ts
// Writes docs/audio/w1-real-guitar.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PitchDetector } from "pitchy";
import { describe, it } from "vitest";
import { ListeningEngine } from "./engine";
import { centsBetween } from "./notes";

const ROOT = process.env.GUITARSET ?? "/tmp/gset";

function readWav(path: string): { sr: number; x: Float32Array } {
  const b = readFileSync(path);
  let p = 12, sr = 0, bits = 16, fmt = 1, ch = 1;
  while (p < b.length) {
    const id = b.toString("ascii", p, p + 4), size = b.readUInt32LE(p + 4);
    if (id === "fmt ") {
      fmt = b.readUInt16LE(p + 8); ch = b.readUInt16LE(p + 10); sr = b.readUInt32LE(p + 12); bits = b.readUInt16LE(p + 22);
    } else if (id === "data") {
      const bytes = bits / 8, n = Math.floor(size / bytes / ch), x = new Float32Array(n), d = p + 8;
      for (let i = 0; i < n; i++) {
        const o = d + i * bytes * ch;
        x[i] = fmt === 3 ? b.readFloatLE(o) : bits === 16 ? b.readInt16LE(o) / 32768 : bits === 24 ? b.readIntLE(o, 3) / 8388608 : b.readInt32LE(o) / 2147483648;
      }
      return { sr, x };
    }
    p += 8 + size + (size % 2);
  }
  throw new Error("no data chunk " + path);
}

type Truth = Record<string, [number, number, number][]>;
type Acc = { n: number; voiced: number; w10: number; w50: number; oct: number; abs: number[]; byString: Record<number, { n: number; w50: number; w10: number }> };
const acc = (): Acc => ({ n: 0, voiced: 0, w10: 0, w50: 0, oct: 0, abs: [], byString: {} });

function score(a: Acc, est: number | null, truth: number, string: number) {
  a.n++;
  const s = (a.byString[string] ??= { n: 0, w50: 0, w10: 0 });
  s.n++;
  if (!est) return;
  a.voiced++;
  const c = centsBetween(est, truth);
  if (Math.abs(c) <= 50) { a.w50++; s.w50++; a.abs.push(Math.abs(c)); }
  if (Math.abs(c) <= 10) { a.w10++; s.w10++; }
  else {
    const r = Math.abs(c) % 1200;
    if (Math.abs(c) > 50 && (r < 50 || r > 1150)) a.oct++;
  }
}

function summary(a: Acc) {
  const s = [...a.abs].sort((x, y) => x - y);
  const pct = (k: number) => Math.round((1000 * k) / Math.max(1, a.n)) / 10;
  return {
    frames: a.n,
    gaveReading: pct(a.voiced),
    rightNote: pct(a.w50), // within 50 cents = named the right note
    within10: pct(a.w10),
    octaveErrors: pct(a.oct),
    medianAbsCentsWhenRight: Math.round(10 * (s[Math.floor(s.length / 2)] ?? NaN)) / 10,
    byString: Object.fromEntries(Object.entries(a.byString).map(([k, v]) => [`string ${6 - +k}`, { frames: v.n, rightNote: Math.round((1000 * v.w50) / v.n) / 10, within10: Math.round((1000 * v.w10) / v.n) / 10 }])),
  };
}

describe.skipIf(!process.env.EVAL)("real guitar (GuitarSet)", () => {
  it("scores detectors", () => {
    const truth: Truth = JSON.parse(readFileSync(join(ROOT, "truth.json"), "utf8"));
    // Optional: only the tracks listed in a JSON file ({ tracks: [...] }), to match a librosa run.
    const only = process.env.TRACKS_JSON ? new Set<string>(JSON.parse(readFileSync(process.env.TRACKS_JSON, "utf8")).tracks) : null;
    if (only) for (const k of Object.keys(truth)) if (!only.has(k)) delete truth[k];
    const outFile = process.env.OUT ?? "docs/audio/w1-real-guitar.json";
    const result: Record<string, unknown> = {};
    for (const [label, dir, suffix] of [["pickup", "audio_mono-pickup_mix", "_mix.wav"], ["mic", "audio_mono-mic", "_mic.wav"]] as const) {
      if (!existsSync(join(ROOT, dir))) continue;
      const det = { "ours: McLeod": acc(), "ours: YIN": acc(), "pitchy (same 29 ms window)": acc(), "pitchy (46 ms window)": acc() };
      let tracks = 0;
      for (const [track, frames] of Object.entries(truth)) {
        const f = join(ROOT, dir, track + suffix);
        if (!existsSync(f) || !frames.length) continue;
        tracks++;
        const { sr, x } = readWav(f);
        // Ours, streamed exactly as in the browser (256-sample chunks).
        const eng = new ListeningEngine({ sampleRate: sr, gateDb: -70 });
        const winIn = Math.round((eng.windowMs / 1000) * sr);
        const centres: number[] = [], yinF: (number | null)[] = [], mpmF: (number | null)[] = [];
        for (let i = 0; i < x.length; i += 256) {
          for (const p of eng.process(x.subarray(i, i + 256), i).pitches) {
            centres.push((p.frame - winIn / 2) / sr);
            yinF.push(p.yin && p.yin.confidence >= 0.6 ? p.yin.freq : null);
            mpmF.push(p.mpm && p.mpm.confidence >= 0.6 ? p.mpm.freq : null);
          }
        }
        const pyShort = PitchDetector.forFloat32Array(winIn), pyLong = PitchDetector.forFloat32Array(2048);
        pyShort.minVolumeDecibels = -70; pyLong.minVolumeDecibels = -70;
        let k = 0;
        for (const [t, f0, s] of frames) {
          while (k + 1 < centres.length && Math.abs(centres[k + 1] - t) <= Math.abs(centres[k] - t)) k++;
          score(det["ours: McLeod"], mpmF[k], f0, s);
          score(det["ours: YIN"], yinF[k], f0, s);
          for (const [name, py, n] of [["pitchy (same 29 ms window)", pyShort, winIn], ["pitchy (46 ms window)", pyLong, 2048]] as const) {
            const st = Math.round(t * sr - n / 2);
            if (st < 0 || st + n > x.length) { score(det[name], null, f0, s); continue; }
            const [pitch, clarity] = py.findPitch(x.subarray(st, st + n), sr);
            score(det[name], clarity >= 0.8 && pitch >= 70 && pitch <= 1400 ? pitch : null, f0, s);
          }
        }
      }
      result[label] = { tracks, detectors: Object.fromEntries(Object.entries(det).map(([k, v]) => [k, summary(v)])) };
    }
    mkdirSync("docs/audio", { recursive: true });
    writeFileSync(outFile, JSON.stringify({ dataset: "GuitarSet solo tracks (CC BY 4.0)", generated: new Date().toISOString(), ...result }, null, 2));
    console.log(JSON.stringify(result, null, 1));
  }, 3_600_000);
});
