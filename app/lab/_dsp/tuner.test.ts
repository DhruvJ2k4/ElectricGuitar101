import { describe, expect, it } from "vitest";
import { Decimator } from "./decimate";
import { midiToFreq, STANDARD, centsBetween } from "./notes";
import { OnsetDetector } from "./onset";
import { synthGuitar } from "./synth";
import { TunerTracker, Needle, type TunerReading } from "./tuner";

const SR = 48000;

/** Run a 48 kHz signal through decimator + onset + tuner exactly like the lab does. */
function runTuner(x: Float32Array) {
  const dec = new Decimator();
  const ons = new OnsetDetector(SR);
  ons.calibrate(x.subarray(0, 4800));
  const tuner = new TunerTracker({ sampleRate: SR / 2 });
  const out: { t: number; r: TunerReading }[] = [];
  for (let i = 0; i < x.length; i += 256) {
    const chunk = x.subarray(i, i + 256);
    if (ons.process(chunk, i).length) tuner.pluck();
    const r = tuner.feed(dec.process(chunk));
    if (r) out.push({ t: (i + 256) / SR, r });
  }
  return out;
}

// A phone-mic-like pluck: hard attack 15 ¢ sharp settling in 150 ms, weak fundamental, hiss, hum.
const phonePluck = (freq: number, detune = 0) =>
  synthGuitar([{ freq: freq * Math.pow(2, detune / 1200), at: 0.3, dur: 2.5, glideCents: 15, glideMs: 150, fundamental: 0.25 }], {
    seconds: 2.6, hissDb: -55, humDb: -50, inharmonicity: 0,
  });

describe("tuner mode", () => {
  it.each(STANDARD.map((s) => [s.name, s.freq] as const))("%s settles on the true pitch and holds still", (_n, f) => {
    for (const detune of [0, -12, 8]) {
      const rs = runTuner(phonePluck(f, detune)).filter((o) => o.t > 0.9 && o.t < 2.2 && o.r.state === "reading");
      expect(rs.length).toBeGreaterThan(40);
      const cents = rs.map((o) => centsBetween(o.r.freq!, f));
      const spread = Math.max(...cents) - Math.min(...cents);
      expect(Math.abs(cents[cents.length - 1] - detune)).toBeLessThan(1.5);
      expect(spread).toBeLessThan(2);
    }
  });

  it("ignores the sharp attack", () => {
    const rs = runTuner(phonePluck(STANDARD[0].freq));
    const early = rs.filter((o) => o.t < 0.3 + 0.25);
    expect(early.every((o) => o.r.state !== "reading")).toBe(true);
  });

  it("calls in-tune only when within 3 ¢ and steady, and says out of tune at 8 ¢", () => {
    const ok = runTuner(phonePluck(midiToFreq(45), 1)).filter((o) => o.t > 1.2 && o.t < 2.2);
    expect(ok.some((o) => o.r.inTune)).toBe(true);
    const off = runTuner(phonePluck(midiToFreq(45), 8)).filter((o) => o.t > 1.2 && o.t < 2.2);
    expect(off.some((o) => o.r.inTune)).toBe(false);
  });

  it("needle is critically damped (no overshoot)", () => {
    const n = new Needle();
    let max = 0;
    for (let i = 0; i < 120; i++) max = Math.max(max, n.step(10, 1 / 60));
    expect(max).toBeLessThanOrEqual(10.01);
    expect(n.x).toBeGreaterThan(9.9);
  });
});
