// Tuner steadiness on real recordings (GuitarSet mic takes). Skipped in normal runs.
//   EVAL=1 npx vitest run app/lab/_dsp/tuner-real.test.ts   (dataset: scripts/audio-eval/README.md)
// Compares the old lab display (median of the last 15 short-window readings) with tuner mode.
import { readFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "vitest";
import { Decimator } from "./decimate";
import { ListeningEngine } from "./engine";
import { centsBetween } from "./notes";
import { TunerTracker } from "./tuner";

const ROOT = process.env.GUITARSET ?? "/tmp/gset";

function readWav(path: string) {
  const b = readFileSync(path);
  let p = 12, sr = 0;
  while (p < b.length) {
    const id = b.toString("ascii", p, p + 4), size = b.readUInt32LE(p + 4);
    if (id === "fmt ") sr = b.readUInt32LE(p + 12);
    if (id === "data") {
      const n = size / 2, x = new Float32Array(n);
      for (let i = 0; i < n; i++) x[i] = b.readInt16LE(p + 8 + i * 2) / 32768;
      return { sr, x };
    }
    p += 8 + size + (size % 2);
  }
  throw new Error("bad wav");
}

describe.skipIf(!process.env.EVAL)("tuner steadiness on real guitar", () => {
  it("old display vs tuner mode", () => {
    const results: Record<string, { notes: number; medianSpread: number; medianError: number; within5: number }> = {};
    const agg = { old: { spread: [] as number[], err: [] as number[] }, tuner: { spread: [] as number[], err: [] as number[] } };
    const files = readdirSync(join(ROOT, "ann")).filter((f) => f.endsWith("_solo.jams"));
    for (const [src, dir, suf] of [["mic", "audio_mono-mic", "_mic.wav"]] as const) {
      for (const f of files) {
        const track = f.replace(".jams", "");
        const wav = join(ROOT, dir, track + suf);
        if (!existsSync(wav)) continue;
        const jams = JSON.parse(readFileSync(join(ROOT, "ann", f), "utf8"));
        const notes: { s: number; st: number; en: number }[] = [];
        const contours: Record<number, { t: number[]; f: number[] }> = {};
        for (const a of jams.annotations) {
          const s = +a.annotation_metadata.data_source;
          if (a.namespace === "note_midi") for (const n of a.data) notes.push({ s, st: n.time, en: n.time + n.duration });
          if (a.namespace === "pitch_contour") contours[s] = { t: a.data.time, f: a.data.value.map((v: { frequency: number; voiced: boolean }) => (v.voiced ? v.frequency : 0)) };
        }
        // Long notes with nothing else sounding: the situation a tuner is used in.
        const solo = notes.filter((n) => n.en - n.st > 0.9 && !notes.some((m) => m !== n && m.st < n.en && m.en > n.st - 0.1));
        if (!solo.length) continue;
        const { sr, x } = readWav(wav);
        for (const n of solo) {
          const a0 = Math.max(0, Math.round((n.st - 0.2) * sr)), a1 = Math.min(x.length, Math.round(n.en * sr));
          const seg = x.subarray(a0, a1);
          const eng = new ListeningEngine({ sampleRate: sr, gateDb: -70 });
          const dec = new Decimator();
          const tuner = new TunerTracker({ sampleRate: sr / 2, windowMs: +(process.env.W ?? 85), tauMs: +(process.env.TAU ?? 60), minClarity: +(process.env.CL ?? 0.9), medianOf: +(process.env.MED ?? 9) });
          const hist: number[] = [];
          const oldV: { t: number; f: number }[] = [], newV: { t: number; f: number }[] = [];
          let plucked = false;
          for (let i = 0; i < seg.length; i += 256) {
            const ch = seg.subarray(i, i + 256);
            const t = (a0 + i + 256) / sr;
            const r = eng.process(ch, i);
            if (!plucked && t >= n.st) { tuner.pluck(); plucked = true; }
            for (const p of r.pitches) if (p.mpm && p.mpm.confidence >= 0.6) {
              hist.push(p.mpm.freq);
              if (hist.length > 15) hist.shift();
              if (hist.length >= 3) oldV.push({ t, f: [...hist].sort((a, b) => a - b)[Math.floor(hist.length / 2)] });
            }
            const tr = tuner.feed(dec.process(ch));
            if (tr?.freq && tr.state === "reading") newV.push({ t, f: tr.freq });
          }
          // Truth: median labelled pitch over the steady part of the note.
          const c = contours[n.s];
          const tf = c.t.map((t, i) => [t, c.f[i]] as const).filter(([t, f]) => f > 0 && t > n.st + 0.35 && t < n.en - 0.1).map(([, f]) => f).sort((a, b) => a - b);
          if (tf.length < 10) continue;
          const truth = tf[Math.floor(tf.length / 2)];
          for (const [k, vals] of [["old", oldV], ["tuner", newV]] as const) {
            const cs = vals.filter((v) => v.t > n.st + 0.35 && v.t < n.en - 0.1).map((v) => centsBetween(v.f, truth)).filter((v) => Math.abs(v) < 100);
            if (cs.length < 5) continue;
            const s = [...cs].sort((a, b) => a - b);
            agg[k].spread.push(s[Math.floor(s.length * 0.9)] - s[Math.floor(s.length * 0.1)]);
            agg[k].err.push(Math.abs(s[Math.floor(s.length / 2)]));
            (agg[k] as { signed?: number[] }).signed ??= [];
            (agg[k] as { signed?: number[] }).signed!.push(s[Math.floor(s.length / 2)]);
            (agg[k] as { early?: number[] }).early ??= [];
            { const e = vals.filter((v) => v.t > n.st + 0.35 && v.t < n.st + 0.6).map((v) => centsBetween(v.f, truth)); const l = vals.filter((v) => v.t > n.en - 0.35 && v.t < n.en - 0.1).map((v) => centsBetween(v.f, truth)); if (e.length && l.length) (agg[k] as { early?: number[] }).early!.push(e.reduce((a, b) => a + b, 0) / e.length - l.reduce((a, b) => a + b, 0) / l.length); }
          }
        }
      }
      for (const k of ["old", "tuner"] as const) {
        const sp = [...agg[k].spread].sort((a, b) => a - b), er = [...agg[k].err].sort((a, b) => a - b);
        results[`${src}: ${k === "old" ? "old lab display" : "tuner mode"}`] = {
          notes: sp.length,
          medianSpread: Math.round(10 * sp[Math.floor(sp.length / 2)]) / 10,
          medianError: Math.round(10 * er[Math.floor(er.length / 2)]) / 10,
          within5: Math.round((1000 * er.filter((e) => e <= 5).length) / er.length) / 10,
          ...{ medianSigned: Math.round(10 * [...((agg[k] as { signed?: number[] }).signed ?? [])].sort((a, b) => a - b)[Math.floor(sp.length / 2)]) / 10,
               earlyMinusLate: Math.round(10 * [...((agg[k] as { early?: number[] }).early ?? [])].sort((a, b) => a - b)[Math.floor(((agg[k] as { early?: number[] }).early ?? []).length / 2)]) / 10 },
        } as typeof results[string];
      }
    }
    writeFileSync("docs/audio/w1-tuner-steadiness.json", JSON.stringify({ dataset: "GuitarSet solo takes, mic, notes > 0.9 s with nothing else sounding", spreadIs: "p10 to p90 of the displayed reading over the steady part of each note, cents", errorIs: "median displayed reading vs labelled pitch, cents", results }, null, 2));
    console.log(JSON.stringify(results, null, 1));
  }, 1_800_000);
});
