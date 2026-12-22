// Backing track for the "one take" lab page: an original E minor rock groove,
// drums and picked bass, synthesised so there is no recording to license and every
// render is identical. Bars differ on purpose (bass movement, kick, a fill) so a
// filter fitted on some bars gets a fair test on another. Noise is drawn fresh for
// every hit: identical hits would look like echoes to the delay finder.
// Throwaway lab code, not production.

export const BPM = 100;
const BEATS = 4;
export const barSeconds = (60 / BPM) * BEATS;

export type SectionId = "quiet" | "band" | "play" | "solo";

export const SECTIONS: { id: SectionId; startBar: number; endBar: number }[] = [
  { id: "quiet", startBar: 0, endBar: 1 }, // nothing plays: room noise
  { id: "band", startBar: 1, endBar: 5 }, // band alone, hands off the strings
  { id: "play", startBar: 5, endBar: 11 }, // band goes on, open low E on beat 1
  { id: "solo", startBar: 11, endBar: 13 }, // band stopped, one hit rings out
];
export const TOTAL_BARS = 13;

/** Start and end of a section in seconds from the first sample of the backing. */
export function sectionSeconds(id: SectionId): { start: number; end: number } {
  const s = SECTIONS.find((x) => x.id === id)!;
  return { start: s.startBar * barSeconds, end: s.endBar * barSeconds };
}

type Bar = {
  /** Eight 8th notes, MIDI numbers (28 = low E on a bass), null = rest. */
  bass: (number | null)[];
  /** Hits in 16ths, 0..15. */
  kick: number[];
  snare: number[];
  openHat?: number;
};

const RIFF: Bar = { bass: [28, 28, null, 28, 31, null, 33, 31], kick: [0, 6, 8], snare: [4, 12] };
const LIFT: Bar = { bass: [33, 33, null, 33, 31, null, 31, 30], kick: [0, 3, 8, 10], snare: [4, 12], openHat: 14 };
const WALK: Bar = { bass: [28, null, 28, 35, 35, null, 33, 31], kick: [0, 6, 10], snare: [4, 12] };
const FILL: Bar = { bass: [35, 35, 38, 35, 33, 31, 30, 31], kick: [0, 8, 10], snare: [4, 10, 12, 13, 14, 15] };
/** One entry per bar from the start of "band" to the end of "play". */
const SONG = [RIFF, LIFT, WALK, FILL, RIFF, WALK, LIFT, RIFF, LIFT, FILL];

const STOP_FADE = 0.06; // s, how fast everything is cut when the band stops
const PEAK = 0.8;

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

/** Mono backing, all 13 bars: silent in "quiet", and from 60 ms into "solo". */
export function renderBand(sampleRate: number): Float32Array {
  const sr = sampleRate;
  const out = new Float32Array(Math.round(TOTAL_BARS * barSeconds * sr));
  const bass = new Float32Array(out.length);
  const noise = rng(101);
  const step = barSeconds / 16;
  const first = sectionSeconds("band").start;
  const stop = sectionSeconds("solo").start;

  const kick = (at: number) => {
    const i0 = Math.round(at * sr), n = Math.round(0.22 * sr);
    let phase = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) {
      const t = i / sr;
      phase += (2 * Math.PI * (48 + 130 * Math.exp(-t / 0.022))) / sr;
      // The beater click is the part a phone speaker can reproduce.
      out[i0 + i] += 0.9 * Math.exp(-t / 0.075) * Math.sin(phase) + 0.35 * Math.exp(-t / 0.004) * noise();
    }
  };
  const snare = (at: number, level: number) => {
    const i0 = Math.round(at * sr), n = Math.round(0.24 * sr);
    const lp = 1 - Math.exp((-2 * Math.PI * 6500) / sr), hp = 1 - Math.exp((-2 * Math.PI * 900) / sr);
    let a = 0, b = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) {
      const t = i / sr;
      a += lp * (noise() - a);
      b += hp * (a - b);
      const body = Math.sin(2 * Math.PI * 190 * t) + 0.6 * Math.sin(2 * Math.PI * 331 * t);
      out[i0 + i] += level * (0.95 * Math.exp(-t / 0.06) * (a - b) + 0.28 * Math.exp(-t / 0.035) * body);
    }
  };
  const hat = (at: number, level: number, decay: number) => {
    const i0 = Math.round(at * sr), n = Math.round(6 * decay * sr);
    const hp = 1 - Math.exp((-2 * Math.PI * 5000) / sr);
    let a = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) {
      const x = noise();
      a += hp * (x - a);
      out[i0 + i] += level * Math.exp(-i / sr / decay) * (x - a);
    }
  };
  // Picked bass: decaying partials as rotating phasors (no sin/exp per sample).
  // The pick close to the bridge keeps the upper partials strong.
  const pluck = (at: number, dur: number, midi: number, level: number) => {
    const i0 = Math.round(at * sr), n = Math.round(dur * sr);
    const f0 = 440 * Math.pow(2, (midi - 69) / 12);
    const attack = 0.0015 * sr, release = 0.02 * sr;
    for (let h = 1; h <= 22; h++) {
      const w = (2 * Math.PI * f0 * h * Math.sqrt(1 + 0.0001 * h * h)) / sr;
      const d = Math.exp(-(1.6 + 0.28 * h) / sr);
      const c = d * Math.cos(w), s = d * Math.sin(w);
      let re = (level * Math.abs(Math.sin(Math.PI * h * 0.13))) / Math.pow(h, 0.55), im = 0;
      for (let i = 0; i < n && i0 + i < bass.length; i++) {
        const nr = re * c - im * s;
        im = re * s + im * c;
        re = nr;
        bass[i0 + i] += im * Math.min(1, i / attack, (n - i) / release);
      }
    }
  };

  SONG.forEach((bar, b) => {
    const t0 = first + b * barSeconds;
    for (const k of bar.kick) kick(t0 + k * step);
    for (const s of bar.snare) snare(t0 + s * step, s % 4 === 0 ? 1 : 0.6);
    for (let e = 0; e < 8; e++) {
      const open = bar.openHat === e * 2;
      hat(t0 + e * 2 * step, open ? 0.3 : e % 2 ? 0.2 : 0.3, open ? 0.07 : 0.018);
      const midi = bar.bass[e];
      if (midi != null) pluck(t0 + e * 2 * step, 2 * step - 0.01, midi, e === 0 ? 0.5 : 0.42);
    }
  });

  // Light drive on the bass adds the overtones that carry it on a small speaker.
  let peak = 0;
  const end = Math.round((stop + STOP_FADE) * sr);
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    const fade = i >= end ? 0 : t > stop ? 1 - (t - stop) / STOP_FADE : 1;
    out[i] = fade * Math.tanh(0.75 * out[i] + 0.5 * Math.tanh(1.8 * bass[i]));
    peak = Math.max(peak, Math.abs(out[i]));
  }
  for (let i = 0; i < out.length; i++) out[i] *= PEAK / peak;
  return out;
}
