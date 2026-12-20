"use client";

import { ensureAudio } from "./audio";
import { mpm } from "./pitch";

/**
 * Design-preview listener. Mic → AnalyserNode, read once per animation frame:
 * - pitch: McLeod (MPM) over the newest ~2 periods of low E
 * - onsets: 128-sample hop energy of the first difference, a rise of 9 dB over the
 *   last ~20 ms and 15 dB over the noise floor (same rule as the W1 lab)
 * All on device; nothing is recorded or sent. W14 moves this into an AudioWorklet.
 */

export interface PitchFrame {
  /** Hz, or null when nothing confident is sounding. */
  freq: number | null;
  confidence: number;
  /** 0..1 input level, for meters. */
  level: number;
  /** Audio-clock time this frame describes. */
  time: number;
}
export interface OnsetEvent {
  /** Audio-clock time of the pick attack, input latency removed. */
  time: number;
  strengthDb: number;
}

type Listener = { onPitch?: (f: PitchFrame) => void; onOnset?: (o: OnsetEvent) => void };

const HOP = 128;
let stream: MediaStream | null = null;
let analyser: AnalyserNode | null = null;
let raf = 0;
const listeners = new Set<Listener>();
let state: "off" | "asking" | "on" | "denied" = "off";
const stateSubs = new Set<(s: typeof state) => void>();

function setState(s: typeof state) {
  state = s;
  stateSubs.forEach((f) => f(s));
}

export function micState() {
  return state;
}
export function onMicState(fn: (s: typeof state) => void) {
  stateSubs.add(fn);
  return () => {
    stateSubs.delete(fn);
  };
}

/** Ask for the mic (call from a tap). Resolves true when listening. */
export async function startListening(): Promise<boolean> {
  if (state === "on") return true;
  const ac = ensureAudio();
  if (!ac || !navigator.mediaDevices?.getUserMedia) {
    setState("denied");
    return false;
  }
  setState("asking");
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      // Guitar, not speech: every voice-call filter off.
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch {
    setState("denied");
    return false;
  }
  const src = ac.createMediaStreamSource(stream);
  analyser = ac.createAnalyser();
  analyser.fftSize = 4096;
  analyser.smoothingTimeConstant = 0;
  src.connect(analyser);
  setState("on");
  loop(ac);
  return true;
}

export function stopListening() {
  cancelAnimationFrame(raf);
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  analyser = null;
  if (state !== "denied") setState("off");
}

export function subscribe(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function loop(ac: AudioContext) {
  const buf = new Float32Array(4096);
  const sr = ac.sampleRate;
  const frameLen = 2 * Math.ceil(sr / 70);
  const frame = new Float32Array(frameLen);
  let lastTime = ac.currentTime;
  let prevSample = 0;
  const hist: number[] = [];
  let noiseDb = -80;
  let lastOnset = -1;
  // Mic input latency is not exposed; 10 ms is a fair desktop/phone median.
  const inLatency = 0.01;

  const tick = () => {
    if (!analyser) return;
    analyser.getFloatTimeDomainData(buf);
    const now = ac.currentTime;
    const fresh = Math.min(buf.length, Math.max(0, Math.round((now - lastTime) * sr)));
    lastTime = now;

    // Onsets over the samples that arrived since the last frame.
    let start = buf.length - fresh;
    prevSample = buf[start - 1] ?? prevSample;
    for (; start + HOP <= buf.length; start += HOP) {
      let e = 0;
      for (let i = start; i < start + HOP; i++) {
        const d = buf[i] - prevSample;
        prevSample = buf[i];
        e += d * d;
      }
      const db = 10 * Math.log10(e / HOP + 1e-12);
      const base = hist.length ? hist.reduce((a, b) => a + b, 0) / hist.length : db;
      hist.push(db);
      if (hist.length > Math.round((0.02 * sr) / HOP)) hist.shift();
      // Noise floor creeps down fast and up slowly.
      noiseDb = db < noiseDb ? noiseDb * 0.9 + db * 0.1 : noiseDb * 0.999 + db * 0.001;
      const t = now - (buf.length - start) / sr - inLatency;
      if (db - base > 9 && db - noiseDb > 15 && t - lastOnset > 0.07) {
        lastOnset = t;
        listeners.forEach((l) => l.onOnset?.({ time: t, strengthDb: db - noiseDb }));
      }
    }

    // Pitch over the newest frame.
    frame.set(buf.subarray(buf.length - frameLen));
    let rms = 0;
    for (let i = 0; i < frameLen; i++) rms += frame[i] * frame[i];
    rms = Math.sqrt(rms / frameLen);
    const level = Math.min(1, rms * 6);
    const p = rms > 0.004 ? mpm(frame, { sampleRate: sr, minFreq: 70, maxFreq: 1400 }) : null;
    const pf: PitchFrame = { freq: p && p.confidence > 0.8 ? p.freq : null, confidence: p?.confidence ?? 0, level, time: now - inLatency };
    listeners.forEach((l) => l.onPitch?.(pf));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

/** Cents from `f` to `ref`, folding octave errors (a common detector slip) back in. */
export function centsOff(f: number, ref: number) {
  let c = 1200 * Math.log2(f / ref);
  while (c > 600) c -= 1200;
  while (c < -600) c += 1200;
  return c;
}
