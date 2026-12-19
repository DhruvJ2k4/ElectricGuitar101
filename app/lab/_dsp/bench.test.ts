// Offline benchmark for the W1 spike. Skipped in normal test runs.
// Run: BENCH=1 npx vitest run app/lab/_dsp/bench.test.ts
// Writes docs/audio/w1-bench.json and prints the tables used in the results doc.
import { writeFileSync, mkdirSync } from "node:fs";
import { describe, it } from "vitest";
import { detectPowerChord } from "./chord";
import { ListeningEngine, type PitchFrame } from "./engine";
import { centsBetween, midiToFreq, noteName, STANDARD } from "./notes";
import { synthGuitar, type SynthOptions } from "./synth";

const SR = 48000;
const CHUNK = 256; // what the worklet posts

const CONDITIONS: Record<string, Omit<SynthOptions, "seconds">> = {
  clean: { hissDb: -70, inharmonicity: 0 },
  "clean, real string stiffness": { hissDb: -70, inharmonicity: 0.00008 },
  crunch: { gain: 6, humDb: -50, hissDb: -65 },
  "high gain + hum": { gain: 20, humDb: -42, hissDb: -58 },
};

const FRETS = [0, 3, 5, 7, 12];

type Agg = { errs: number[]; frames: number; nulls: number; octave: number; ttp: number[] };
const pct = (a: number, b: number) => (b ? Math.round((1000 * a) / b) / 10 : 0);
const median = (a: number[]) => {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};
const p95 = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length * 0.95)];
};

function run(sig: Float32Array, calib = true) {
  const eng = new ListeningEngine({ sampleRate: SR, gateDb: -55 });
  if (calib) eng.onsets.calibrate(sig.subarray(0, 4800));
  const pitches: PitchFrame[] = [];
  const onsets: number[] = [];
  for (let i = 0; i < sig.length; i += CHUNK) {
    const r = eng.process(sig.subarray(i, i + CHUNK), i);
    pitches.push(...r.pitches);
    onsets.push(...r.onsets.map((o) => o.frame));
  }
  return { pitches, onsets, windowMs: eng.windowMs };
}

describe.skipIf(!process.env.BENCH)("W1 offline benchmark", () => {
  it("runs", () => {
    const out: Record<string, unknown> = {};
    const cpu: number[] = [];

    // A + B: per-string accuracy and time-to-pitch, streaming engine.
    const accuracy: Record<string, Record<string, Record<string, unknown>>> = {};
    for (const [cond, o] of Object.entries(CONDITIONS)) {
      accuracy[cond] = {};
      for (const s of STANDARD) {
        const agg = { yin: blank(), mpm: blank() } as Record<"yin" | "mpm", Agg>;
        for (const fret of FRETS) {
          const freq = midiToFreq(s.midi + fret);
          const at = 0.2;
          const sig = synthGuitar([{ freq, at, dur: 1 }], { ...o, seconds: 0.9, seed: s.midi * 31 + fret });
          const { pitches } = run(sig);
          for (const p of pitches) cpu.push(p.cpuMs);
          for (const alg of ["yin", "mpm"] as const) {
            const a = agg[alg];
            const win = pitches.filter((p) => p.frame / SR > at + 0.08 && p.frame / SR < at + 0.6);
            for (const p of win) {
              a.frames++;
              const r = p[alg];
              if (!r) { a.nulls++; continue; }
              const c = centsBetween(r.freq, freq);
              if (Math.abs(c) > 300) a.octave++;
              else a.errs.push(c);
            }
            // time to first of 3 consecutive frames within 20 cents
            const after = pitches.filter((p) => p.frame / SR >= at);
            for (let i = 0; i + 2 < after.length; i++) {
              const ok = [0, 1, 2].every((k) => {
                const r = after[i + k][alg];
                return r && Math.abs(centsBetween(r.freq, freq)) < 20;
              });
              if (ok) { a.ttp.push((after[i].frame / SR - at) * 1000); break; }
            }
          }
        }
        accuracy[cond][s.name] = Object.fromEntries(
          (["yin", "mpm"] as const).map((alg) => {
            const a = agg[alg];
            const abs = a.errs.map(Math.abs);
            return [alg, {
              medianCents: round(median(a.errs)),
              within5: pct(abs.filter((x) => x <= 5).length, a.frames),
              within10: pct(abs.filter((x) => x <= 10).length, a.frames),
              wrongNote: pct(a.octave, a.frames),
              noReading: pct(a.nulls, a.frames),
              timeToPitchMs: round(median(a.ttp)),
            }];
          }),
        );
      }
    }
    out.accuracy = accuracy;

    // High frets on the top strings (solo territory).
    const high: Record<string, unknown> = {};
    for (const [name, midi] of [["B3 fret 20", 59 + 20], ["E4 fret 17", 64 + 17], ["E4 fret 22", 64 + 22]] as const) {
      const freq = midiToFreq(midi);
      const sig = synthGuitar([{ freq, at: 0.2, dur: 0.8 }], { ...CONDITIONS["high gain + hum"], seconds: 0.8 });
      const { pitches } = run(sig);
      const win = pitches.filter((p) => p.frame / SR > 0.28 && p.frame / SR < 0.7);
      high[`${name} (${noteName(midi)}, high gain)`] = Object.fromEntries((["yin", "mpm"] as const).map((alg) => {
        const errs = win.map((p) => (p[alg] ? centsBetween(p[alg]!.freq, freq) : NaN));
        return [alg, { medianCents: round(median(errs.filter((e) => !isNaN(e)))), within10: pct(errs.filter((e) => Math.abs(e) <= 10).length, errs.length) }];
      }));
    }
    out.highFrets = high;

    // C: onset timing. 16 notes, then fast 8ths at 160 bpm, clean and high gain.
    const onsetRes: Record<string, unknown> = {};
    for (const [label, gap] of [["quarter notes 90 bpm", 60 / 90], ["8th notes 160 bpm", 30 / 160]] as const) {
      for (const cond of ["clean", "high gain + hum"]) {
        const times = Array.from({ length: 16 }, (_, i) => 0.3 + i * gap + (((i * 7919) % 11) - 5) / 1000);
        const sig = synthGuitar(times.map((at, i) => ({ freq: midiToFreq(40 + ((i * 5) % 17)), at, dur: gap * 1.5 })), {
          ...CONDITIONS[cond], seconds: times[15] + 0.8,
        });
        const { onsets } = run(sig);
        const errs: number[] = [];
        let missed = 0;
        for (const t of times) {
          const near = onsets.map((f) => f / SR - t).filter((d) => Math.abs(d) < 0.03);
          if (!near.length) missed++;
          else errs.push(near.reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b)) * 1000);
        }
        onsetRes[`${label}, ${cond}`] = {
          notes: times.length,
          missed,
          extra: onsets.length - (times.length - missed),
          meanErrMs: round(errs.reduce((a, b) => a + b, 0) / errs.length),
          maxAbsErrMs: round(Math.max(...errs.map(Math.abs))),
        };
      }
    }
    out.onsets = onsetRes;

    // E: power chords.
    const chords: Record<string, unknown> = {};
    const DEC = 24000;
    for (const cond of ["clean", "crunch", "high gain + hum"]) {
      let ok = 0, total = 0, fifthOk = 0, mutedCaught = 0, mutedTotal = 0;
      for (let midi = 40; midi <= 52; midi++) {
        for (const muted of [false, true]) {
          const sig = synthGuitar(
            [
              { freq: midiToFreq(midi), at: 0, dur: 1 },
              ...(muted ? [] : [{ freq: midiToFreq(midi + 7), at: 0.006, dur: 1 }]),
              { freq: midiToFreq(midi + 12), at: 0.012, dur: 1, amp: 0.2 },
            ],
            { ...CONDITIONS[cond], seconds: 0.5, sampleRate: DEC, seed: midi },
          ).slice(2400, 2400 + 4096);
          const r = detectPowerChord(sig, DEC)!;
          if (muted) { mutedTotal++; if (!r.hasFifth) mutedCaught++; continue; }
          total++;
          if (r.rootMidi === midi) ok++;
          if (r.hasFifth) fifthOk++;
        }
      }
      chords[cond] = { rootCorrect: pct(ok, total), fifthHeard: pct(fifthOk, total), mutedFifthCaught: pct(mutedCaught, mutedTotal), chords: total };
    }
    out.powerChords = chords;

    out.cpuPerHopMs = { mean: round(cpu.reduce((a, b) => a + b, 0) / cpu.length, 3), p95: round(p95(cpu), 3), hopMs: (256 / SR) * 1000 };
    out.pitchWindowMs = round(run(new Float32Array(4800)).windowMs);
    out.generated = new Date().toISOString();

    mkdirSync("docs/audio", { recursive: true });
    writeFileSync("docs/audio/w1-bench.json", JSON.stringify(out, null, 2));
    console.log(JSON.stringify(out, null, 1));
  }, 300000);
});

function blank(): Agg {
  return { errs: [], frames: 0, nulls: 0, octave: 0, ttp: [] };
}
function round(x: number, d = 1) {
  const k = Math.pow(10, d);
  return Math.round(x * k) / k;
}
