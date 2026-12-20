/**
 * Concept-preview audio. One AudioContext, created only inside a user gesture.
 * Pluck = Karplus-Strong rendered into a cached AudioBuffer (cheap, no worklet).
 * Every sound also emits an "energy" event so the living background's strings
 * can shiver with it.
 *
 * Sound rules (founder feedback, v5):
 * - Only instrument interactions make musical sound: plucking a string, picking a
 *   guitar or pickup (a strum of that guitar's voice), turning amp knobs, the
 *   metronome, and the tuner's in-tune chime.
 * - Ordinary buttons, cards and navigation are silent, or at most `uiTick()`: one
 *   shared, very soft tactile tick. Never a random note.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const ksCache = new Map<string, AudioBuffer>();

export const STANDARD_TUNING = [
  { name: "E", octave: 2, freq: 82.41 },
  { name: "A", octave: 2, freq: 110.0 },
  { name: "D", octave: 3, freq: 146.83 },
  { name: "G", octave: 3, freq: 196.0 },
  { name: "B", octave: 3, freq: 246.94 },
  { name: "E", octave: 4, freq: 329.63 },
] as const;

/** Guitar string number (1 = high e, 6 = low E) to open frequency. */
export function stringFreq(stringNumber: number, fret = 0): number {
  const open = STANDARD_TUNING[6 - stringNumber]?.freq ?? 82.41;
  return open * Math.pow(2, fret / 12);
}

/** Call from a click/keydown/pointerdown handler. Returns null on the server or if unsupported. */
export function ensureAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: "interactive" });
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(comp).connect(ctx.destination);
    // Dev only: lets the browser sync check read the audio clock.
    if (process.env.NODE_ENV !== "production") (window as unknown as { __egCtx?: AudioContext }).__egCtx = ctx;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** True once a user gesture has started audio. Use before sounds that aren't tied to a gesture. */
export function audioUnlocked(): boolean {
  return ctx !== null && ctx.state === "running";
}

export function audioNow(): number {
  return ctx?.currentTime ?? 0;
}

/**
 * The audio-clock time of the sample leaving the speaker right now. Visuals that
 * must match a scheduled sound (metronome beats, playheads) read this instead of
 * `currentTime`, which runs ahead of what you hear by the output latency.
 */
export function audibleNow(): number {
  if (!ctx) return 0;
  const ts = typeof ctx.getOutputTimestamp === "function" ? ctx.getOutputTimestamp() : null;
  if (ts && ts.contextTime !== undefined && ts.performanceTime !== undefined && ts.performanceTime > 0) {
    const t = ts.contextTime + (performance.now() - ts.performanceTime) / 1000;
    // Guard against a stale timestamp (some browsers stop updating it when idle).
    if (Math.abs(t - ctx.currentTime) < 0.5) return t;
  }
  return ctx.currentTime - (ctx.outputLatency || 0);
}

export function getMaster(): GainNode | null {
  return master;
}

export function emitEnergy(amount: number, delayMs = 0) {
  if (typeof window === "undefined") return;
  const fire = () => window.dispatchEvent(new CustomEvent("eg:energy", { detail: amount }));
  if (delayMs > 0) window.setTimeout(fire, delayMs);
  else fire();
}

function ksBuffer(ac: AudioContext, freq: number, seconds: number, brightness: number): AudioBuffer {
  const key = `${freq.toFixed(2)}:${seconds}:${brightness.toFixed(2)}`;
  const hit = ksCache.get(key);
  if (hit) return hit;
  const sr = ac.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ac.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);
  // Averaging filter adds half a sample of delay.
  const N = Math.max(2, Math.round(sr / freq - 0.5));
  const ring = new Float32Array(N);
  // Noise burst, softened by a one-pole low-pass (brightness), with a pick-position comb.
  let lp = 0;
  const a = 0.15 + brightness * 0.8;
  const noise = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    lp += a * (Math.random() * 2 - 1 - lp);
    noise[i] = lp;
  }
  const pickOffset = Math.floor(N / 6);
  for (let i = 0; i < N; i++) ring[i] = noise[i] - 0.6 * noise[(i + pickOffset) % N];
  // Decay to -60 dB over `seconds` (longer for low strings, like real ones).
  const periods = seconds * freq;
  const rho = Math.pow(0.001, 1 / periods);
  let idx = 0;
  let peak = 0;
  for (let i = 0; i < len; i++) {
    const next = idx + 1 === N ? 0 : idx + 1;
    const v = ring[idx];
    out[i] = v;
    if (Math.abs(v) > peak) peak = Math.abs(v);
    ring[idx] = rho * 0.5 * (v + ring[next]);
    idx = next;
  }
  const norm = peak > 0 ? 0.9 / peak : 1;
  const fade = Math.floor(sr * 0.05);
  for (let i = 0; i < len; i++) {
    let g = norm;
    if (i > len - fade) g *= (len - i) / fade;
    out[i] *= g;
  }
  ksCache.set(key, buf);
  return buf;
}

export interface PluckOptions {
  when?: number;
  gain?: number;
  /** 0 (neck pickup, dark) to 1 (bridge, bright). */
  tone?: number;
  seconds?: number;
  /** Route somewhere other than master (e.g. the rig chain). */
  destination?: AudioNode;
}

export function pluck(freq: number, opts: PluckOptions = {}): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const tone = opts.tone ?? 0.55;
  const seconds = opts.seconds ?? (freq < 150 ? 2.6 : 1.9);
  const src = ac.createBufferSource();
  src.buffer = ksBuffer(ac, freq, seconds, tone);
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1400 + tone * 5200;
  lp.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.value = opts.gain ?? 0.55;
  src.connect(lp).connect(g).connect(opts.destination ?? master);
  const when = opts.when ?? ac.currentTime;
  src.start(when);
  emitEnergy(Math.min(1, (opts.gain ?? 0.55) * 1.6), Math.max(0, (when - ac.currentTime) * 1000));
}

/** Metronome click: a short woodblock-like tock, higher and louder on the downbeat. */
export function click(when?: number, accent = false, gain = 0.5): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const t = when ?? ac.currentTime;
  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(accent ? 1960 : 1320, t);
  osc.frequency.exponentialRampToValueAtTime(accent ? 1500 : 1000, t + 0.03);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = accent ? 1900 : 1300;
  bp.Q.value = 2.5;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain * (accent ? 1 : 0.62), t + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  osc.connect(bp).connect(g).connect(master);
  osc.start(t);
  osc.stop(t + 0.07);
}

/** The tuner's in-tune chime: a soft E and B (a fifth, from the guitar's own key). */
export function chime(): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const t = ac.currentTime;
  [659.25, 987.77].forEach((f, i) => {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;
    const g = ac.createGain();
    const s = t + i * 0.09;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.14, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.9);
    osc.connect(g).connect(master!);
    osc.start(s);
    osc.stop(s + 1);
  });
  emitEnergy(0.4);
}

let noiseTick: AudioBuffer | null = null;
function tickBuffer(ac: AudioContext): AudioBuffer {
  if (noiseTick && noiseTick.sampleRate === ac.sampleRate) return noiseTick;
  const len = Math.floor(ac.sampleRate * 0.012);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  // Fixed seed so every tick sounds identical (a real detent doesn't vary).
  let seed = 7;
  for (let i = 0; i < len; i++) {
    seed = (seed * 16807) % 2147483647;
    d[i] = ((seed / 2147483647) * 2 - 1) * Math.pow(1 - i / len, 4);
  }
  noiseTick = buf;
  return buf;
}

/** Mechanical tick for knob detents and the pickup switch (instrument hardware). */
export function tick(gain = 0.12): void {
  const ac = ensureAudio();
  if (!ac || !master) return;
  const src = ac.createBufferSource();
  src.buffer = tickBuffer(ac);
  const hp = ac.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2500;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(hp).connect(g).connect(master);
  src.start(ac.currentTime);
}

/**
 * The one UI sound: a very soft, short, identical tactile tick for choices and
 * toggles. Never musical, never louder than this. Buttons and links stay silent.
 */
export function uiTick(): void {
  tick(0.045);
}

/* ------------------------------------------------------------------ */
/* Chords                                                               */
/* ------------------------------------------------------------------ */

/** [string, fret] pairs, low string first. Fret -1 = not played. */
export type Shape = readonly (readonly [number, number])[];

export const SHAPES = {
  /** E5 power chord: E2, B2, E3 (the sound of a guitar being picked up and played). */
  E5: [
    [6, 0],
    [5, 2],
    [4, 2],
  ],
  /** Open E major: the full, resolved sound for a real unlock. */
  E: [
    [6, 0],
    [5, 2],
    [4, 2],
    [3, 1],
    [2, 0],
    [1, 0],
  ],
} as const satisfies Record<string, Shape>;

export interface StrumOptions extends Omit<PluckOptions, "when"> {
  when?: number;
  /** Seconds between strings (a real strum is 8–25 ms per string). */
  spread?: number;
  /** "down" plays low to high, like a pick moving toward the floor. */
  dir?: "down" | "up";
}

/** A strummed chord, Karplus-Strong per string, level-balanced so big chords aren't louder. */
export function strum(shape: Shape, opts: StrumOptions = {}): void {
  const ac = ensureAudio();
  if (!ac) return;
  const notes = (opts.dir === "up" ? [...shape].reverse() : shape).filter(([, f]) => f >= 0);
  const t0 = opts.when ?? ac.currentTime + 0.01;
  const spread = opts.spread ?? 0.014;
  const per = (opts.gain ?? 0.6) / Math.sqrt(notes.length);
  notes.forEach(([s, f], i) =>
    pluck(stringFreq(s, f), {
      ...opts,
      when: t0 + i * spread,
      // Higher strings a touch quieter, like a real downstroke.
      gain: per * (1 - i * 0.04),
    }),
  );
}
