import { describe, expect, it } from "vitest";
import { detectPowerChord } from "./chord";
import { ListeningEngine } from "./engine";
import { centsBetween, midiToFreq, nearestNote, STANDARD } from "./notes";
import { frameLengthFor, mpm, yin } from "./pitch";
import { synthGuitar } from "./synth";

const SR = 48000;
const DEC = 24000;

function steadyFrame(freq: number, gain = 0, noisy = false, inharmonicity = 0) {
  const sig = synthGuitar([{ freq, at: 0, dur: 1 }], {
    seconds: 0.5,
    gain,
    humDb: noisy ? -45 : undefined,
    hissDb: noisy ? -60 : undefined,
    sampleRate: DEC,
    inharmonicity,
  });
  const n = frameLengthFor(DEC, 70);
  return sig.slice(Math.round(0.15 * DEC), Math.round(0.15 * DEC) + n);
}

describe("notes", () => {
  it("names notes and cents", () => {
    expect(nearestNote(440).name).toBe("A4");
    expect(nearestNote(82.41).name).toBe("E2");
    expect(Math.round(centsBetween(midiToFreq(69) * Math.pow(2, 10 / 1200), 440))).toBe(10);
  });
});

const notes = STANDARD.flatMap((s) => [0, 5, 12].map((fret) => ({ label: `${s.name}+${fret}`, freq: midiToFreq(s.midi + fret) })));

describe.each([
  ["yin", yin],
  ["mpm", mpm],
] as const)("%s", (_name, detect) => {
  it.each(notes)("clean $label within 3 cents", ({ freq }) => {
    const r = detect(steadyFrame(freq), { sampleRate: DEC });
    expect(r).not.toBeNull();
    expect(Math.abs(centsBetween(r!.freq, freq))).toBeLessThan(3);
  });
  it.each(notes)("high gain + hum + hiss $label within 10 cents", ({ freq }) => {
    const r = detect(steadyFrame(freq, 20, true), { sampleRate: DEC });
    expect(r).not.toBeNull();
    expect(Math.abs(centsBetween(r!.freq, freq))).toBeLessThan(10);
  });
});

describe("onsets", () => {
  const times = [0.3, 0.8, 1.25, 1.75, 2.1, 2.6];
  for (const gain of [0, 20]) {
    it(`finds each pick attack within 3 ms (gain ${gain})`, () => {
      const sig = synthGuitar(
        times.map((at, i) => ({ freq: STANDARD[i % 6].freq, at, dur: 0.6 })),
        { seconds: 3.2, gain, hissDb: -65 },
      );
      const eng = new ListeningEngine({ sampleRate: SR });
      eng.onsets.calibrate(sig.slice(0, 4800));
      const found: number[] = [];
      for (let i = 0; i < sig.length; i += 128) found.push(...eng.process(sig.subarray(i, i + 128), i).onsets.map((o) => o.frame / SR));
      expect(found.length).toBe(times.length);
      found.forEach((f, i) => expect(Math.abs(f - times[i]) * 1000).toBeLessThan(3));
    });
  }
});

describe("power chords", () => {
  const chord = (rootMidi: number, gain: number, mutedFifth = false) =>
    synthGuitar(
      [
        { freq: midiToFreq(rootMidi), at: 0, dur: 1 },
        ...(mutedFifth ? [] : [{ freq: midiToFreq(rootMidi + 7), at: 0.005, dur: 1 }]),
        { freq: midiToFreq(rootMidi + 12), at: 0.01, dur: 1, amp: 0.2 },
      ],
      { seconds: 0.6, gain, sampleRate: DEC, hissDb: -60 },
    ).slice(Math.round(0.1 * DEC), Math.round(0.1 * DEC) + 4096);

  it.each([
    ["E5", 40], ["F5", 41], ["G5", 43], ["A5", 45], ["C5", 48], ["D5", 50],
  ] as const)("%s clean and distorted", (_n, midi) => {
    for (const gain of [0, 8, 20]) {
      const r = detectPowerChord(chord(midi, gain), DEC)!;
      expect(r.rootMidi).toBe(midi);
      expect(r.hasFifth).toBe(true);
    }
  });

  it.each([40, 45, 50])("a single low note (midi %i) is not a power chord an octave up", (midi) => {
    const x = synthGuitar([{ freq: midiToFreq(midi), at: 0, dur: 0.65 }], { seconds: 0.6, gain: 4, humDb: -55, hissDb: -66, sampleRate: DEC });
    const r = detectPowerChord(x.slice(Math.round(0.37 * DEC) - 4096, Math.round(0.37 * DEC)), DEC)!;
    expect(r.rootMidi).toBe(midi);
    expect(r.hasFifth).toBe(false);
  });

  it("flags a missing fifth", () => {
    const r = detectPowerChord(chord(43, 0, true), DEC)!;
    expect(r.rootMidi).toBe(43);
    expect(r.hasFifth).toBe(false);
  });
});
