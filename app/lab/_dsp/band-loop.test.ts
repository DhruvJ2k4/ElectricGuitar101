import { describe, expect, it } from "vitest";
import { barSeconds, renderBand, SECTIONS, sectionSeconds, TOTAL_BARS } from "./band-loop";

const power = (x: Float32Array, from: number, to: number) => {
  let e = 0;
  for (let i = Math.round(from); i < Math.round(to); i++) e += x[i] * x[i];
  return e / (to - from);
};

describe("timeline", () => {
  it("covers all 13 bars at 100 BPM without gaps", () => {
    expect(barSeconds).toBeCloseTo(2.4);
    expect(SECTIONS.map((s) => s.id)).toEqual(["quiet", "band", "play", "solo"]);
    expect(SECTIONS[0].startBar).toBe(0);
    SECTIONS.slice(1).forEach((s, i) => expect(s.startBar).toBe(SECTIONS[i].endBar));
    expect(SECTIONS[SECTIONS.length - 1].endBar).toBe(TOTAL_BARS);
    expect(sectionSeconds("play").start).toBeCloseTo(12);
    expect(sectionSeconds("solo").end).toBeCloseTo(31.2);
  });
});

describe.each([44100, 48000])("backing at %i Hz", (sr) => {
  const x = renderBand(sr);
  const bar = barSeconds * sr;

  it("is the full length, peaks at 0.8 and is the same every time", () => {
    expect(x.length).toBe(Math.round(31.2 * sr));
    expect(x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeCloseTo(0.8, 3);
    expect(renderBand(sr)).toEqual(x);
  });

  it("is silent in quiet, and in solo from 100 ms on", () => {
    expect(power(x, 0, bar)).toBe(0);
    expect(power(x, 11 * bar + 0.1 * sr, x.length)).toBe(0);
  });

  it("keeps a steady level from bar to bar", () => {
    const levels = Array.from({ length: 10 }, (_, i) => 10 * Math.log10(power(x, (i + 1) * bar, (i + 2) * bar)));
    expect(Math.max(...levels) - Math.min(...levels)).toBeLessThan(2);
  });

  it("ends the band section on a bar unlike the ones before it, so it can test a filter fitted on those", () => {
    const at = (b: number) => x.subarray(Math.round(b * bar), Math.round(b * bar) + Math.floor(bar));
    const last = at(4);
    for (const b of [1, 2, 3]) {
      const diff = last.map((v, i) => v - at(b)[i]);
      expect(power(diff, 0, diff.length)).toBeGreaterThan(0.5 * power(last, 0, last.length));
    }
  });

  it("has enough above 300 Hz to be heard on a phone speaker", () => {
    // One-pole high-pass: gentler than a real phone speaker, so a fair lower bar.
    const k = 1 - Math.exp((-2 * Math.PI * 300) / sr);
    let lp = 0;
    const hi = x.map((v) => v - (lp += k * (v - lp)));
    expect(10 * Math.log10(power(hi, bar, 11 * bar) / power(x, bar, 11 * bar))).toBeGreaterThan(-9);
  });
});
