// Synthetic electric-guitar signals for the offline benchmark: additive partials
// with string inharmonicity, per-partial decay, a pick-noise burst, optional
// amp distortion, 50 Hz mains hum (India) and hiss. Not a real guitar, so the
// benchmark proves the code paths; Dhruv's rig test proves the real thing.
// Throwaway lab code, not production.

export type Pluck = {
  freq: number;
  at: number;
  dur?: number;
  amp?: number;
  /** Pitch starts this many cents sharp and settles (real strings do this after a hard pluck). */
  glideCents?: number;
  glideMs?: number;
  /** 0..1: how much of the fundamental survives (phone mics roll off the low end). */
  fundamental?: number;
};

export type SynthOptions = {
  sampleRate?: number;
  seconds: number;
  gain?: number; // 0 = clean, ~5 crunch, ~20 high gain
  humDb?: number; // e.g. -45
  hissDb?: number; // e.g. -60
  seed?: number;
  inharmonicity?: number;
};

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 0xffffffff;
  };
}

export function synthGuitar(plucks: Pluck[], o: SynthOptions): Float32Array {
  const sr = o.sampleRate ?? 48000;
  const n = Math.round(o.seconds * sr);
  const out = new Float32Array(n);
  const rand = rng(o.seed ?? 7);
  const B = o.inharmonicity ?? 0.00008;
  for (const p of plucks) {
    const start = Math.round(p.at * sr);
    const len = Math.min(n - start, Math.round((p.dur ?? 2) * sr));
    const amp = p.amp ?? 0.3;
    const nyq = sr / 2;
    for (let h = 1; h <= 30; h++) {
      const fh = p.freq * h * Math.sqrt(1 + B * h * h);
      if (fh > nyq * 0.9) break;
      // pluck near the bridge: brighter, partial amplitudes fall ~1/h
      const a = (amp / h) * (0.6 + 0.4 * Math.abs(Math.sin((Math.PI * h) / 7))) * (h === 1 ? (p.fundamental ?? 1) : 1);
      const decay = 1.2 + 0.35 * h; // higher partials die faster
      const ph = rand() * 2 * Math.PI;
      const w = (2 * Math.PI * fh) / sr;
      const g = p.glideCents ?? 0, gt = (p.glideMs ?? 150) / 1000;
      let phase = ph;
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const attack = Math.min(1, i / (0.002 * sr));
        phase += g ? w * Math.pow(2, (g * Math.exp(-t / gt)) / 1200) : w;
        out[start + i] += a * attack * Math.exp(-decay * t) * Math.sin(phase);
      }
    }
    // pick noise: 3 ms burst
    const burst = Math.round(0.003 * sr);
    for (let i = 0; i < burst && start + i < n; i++) out[start + i] += (rand() * 2 - 1) * amp * 0.5 * (1 - i / burst);
  }
  const g = o.gain ?? 0;
  if (g > 0) {
    const norm = Math.tanh(g * 0.3);
    for (let i = 0; i < n; i++) out[i] = (0.3 * Math.tanh(g * out[i])) / norm;
  }
  if (o.humDb != null) {
    const a = Math.pow(10, o.humDb / 20);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      out[i] += a * (Math.sin(2 * Math.PI * 50 * t) + 0.5 * Math.sin(2 * Math.PI * 100 * t) + 0.3 * Math.sin(2 * Math.PI * 150 * t));
    }
  }
  if (o.hissDb != null) {
    const a = Math.pow(10, o.hissDb / 20) * Math.sqrt(3);
    for (let i = 0; i < n; i++) out[i] += a * (rand() * 2 - 1);
  }
  return out;
}
