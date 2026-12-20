// Note maths for the W1 audio spike. Throwaway lab code, not production.

export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

export const freqToMidi = (f: number) => 69 + 12 * Math.log2(f / 440);
export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const centsBetween = (f: number, ref: number) => 1200 * Math.log2(f / ref);

export function noteName(midi: number): string {
  const m = Math.round(midi);
  return `${NOTE_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
}

/** Nearest equal-tempered note to a frequency, with the offset in cents. */
export function nearestNote(f: number) {
  const midi = Math.round(freqToMidi(f));
  return { midi, name: noteName(midi), cents: centsBetween(f, midiToFreq(midi)) };
}

/** Standard tuning, low to high: string 6 (low E) first. */
export const STANDARD = [
  { string: 6, name: "E2", midi: 40 },
  { string: 5, name: "A2", midi: 45 },
  { string: 4, name: "D3", midi: 50 },
  { string: 3, name: "G3", midi: 55 },
  { string: 2, name: "B3", midi: 59 },
  { string: 1, name: "E4", midi: 64 },
].map((s) => ({ ...s, freq: midiToFreq(s.midi) }));
