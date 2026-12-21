// Browser side of the W1 spike: mic/interface capture through an AudioWorklet,
// the listening engine, calibration, metronome and the loopback latency test.
// Throwaway lab code, not production. Nothing is recorded or uploaded.

import { detectPowerChord, type PowerChordResult } from "../_dsp/chord";
import { ListeningEngine, type PitchFrame } from "../_dsp/engine";
import type { Onset } from "../_dsp/onset";
import { TunerTracker, type TunerReading } from "../_dsp/tuner";

export type ChunkEvent = { onsets: Onset[]; pitches: PitchFrame[]; peak: number; rmsDb: number; tuner: TunerReading | null };
export type Listener = (e: ChunkEvent) => void;

export type Calibration = { noiseDb: number; humDb: number; humHz: 50 | 60; gateDb: number };

export type LatencyInfo = {
  sampleRate: number;
  baseLatencyMs: number | null;
  outputLatencyMs: number | null;
  trackLatencyMs: number | null;
  chunkMs: number;
  pitchWindowMs: number;
  /** Age of each chunk's last sample when the main thread finished processing it. */
  pipeline: { meanMs: number; p95Ms: number; n: number };
  /** Main thread work per chunk (detectors). */
  cpu: { meanMs: number; p95Ms: number };
  /** Delay from processing to the next painted frame. */
  paint: { meanMs: number };
};

const RING_SECONDS = 1;

function stats(a: number[]) {
  if (!a.length) return { meanMs: NaN, p95Ms: NaN, n: 0 };
  const s = [...a].sort((x, y) => x - y);
  return { meanMs: s.reduce((x, y) => x + y, 0) / s.length, p95Ms: s[Math.floor(s.length * 0.95)], n: s.length };
}

function goertzelDb(x: Float32Array, f: number, sr: number) {
  const c = 2 * Math.cos((2 * Math.PI * f) / sr);
  let s1 = 0, s2 = 0;
  for (let i = 0; i < x.length; i++) {
    const s0 = x[i] + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const mag = Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)) / x.length * 2;
  return 20 * Math.log10(mag / Math.SQRT2 + 1e-12); // as RMS dBFS
}

export class LabAudio {
  ctx: AudioContext | null = null;
  stream: MediaStream | null = null;
  engine: ListeningEngine | null = null;
  settings: MediaTrackSettings | null = null;
  calibration: Calibration | null = null;
  private node: AudioWorkletNode | null = null;
  private listeners = new Set<Listener>();
  private raw: Float32Array = new Float32Array(48000);
  private rawPos = 0;
  private dec: Float32Array = new Float32Array(24000);
  private decPos = 0;
  private pipeline: number[] = [];
  private cpu: number[] = [];
  private paint: number[] = [];
  private paintPending = false;
  tuner: TunerTracker | null = null;
  /** Tuner mode costs CPU: only the tabs that show it switch it on. */
  tunerOn = false;
  private pendingDec: Float32Array[] = [];

  get running() {
    return !!this.ctx && this.ctx.state === "running";
  }
  get sampleRate() {
    return this.ctx?.sampleRate ?? 48000;
  }
  /** Context time (s) of the newest processed sample. */
  lastFrame = 0;

  async start(deviceId?: string) {
    await this.stop();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        // Phone call processing wrecks guitar: it gates sustain and pumps the level.
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });
    const ctx = new AudioContext({ latencyHint: "interactive" });
    await ctx.audioWorklet.addModule("/lab/capture-worklet.js");
    const src = ctx.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(ctx, "w1-capture", { numberOfInputs: 1, numberOfOutputs: 1, channelCountMode: "max" });
    const mute = ctx.createGain();
    mute.gain.value = 0;
    src.connect(node).connect(mute).connect(ctx.destination); // keeps the node pulled
    const sr = ctx.sampleRate;
    this.raw = new Float32Array(Math.round(sr * RING_SECONDS));
    this.dec = new Float32Array(Math.round((sr / 2) * RING_SECONDS));
    this.rawPos = this.decPos = 0;
    this.engine = new ListeningEngine({ sampleRate: sr, gateDb: -60 });
    this.engine.runYin = false;
    this.tuner = new TunerTracker({ sampleRate: sr / 2 });
    this.engine.onDecimated = (d) => {
      if (this.tunerOn) this.pendingDec.push(d);
      for (let i = 0; i < d.length; i++) {
        this.dec[this.decPos] = d[i];
        this.decPos = (this.decPos + 1) % this.dec.length;
      }
    };
    node.port.onmessage = (ev: MessageEvent<{ start: number; samples: Float32Array }>) => this.onChunk(ev.data.start, ev.data.samples);
    if (ctx.state !== "running") await ctx.resume();
    this.ctx = ctx;
    this.stream = stream;
    this.node = node;
    this.settings = stream.getAudioTracks()[0]?.getSettings() ?? null;
    this.pipeline = [];
    this.cpu = [];
    this.paint = [];
  }

  async stop() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.node?.port.close();
    await this.ctx?.close().catch(() => {});
    this.ctx = null;
    this.stream = null;
    this.node = null;
  }

  setTunerMode(on: boolean) {
    this.tunerOn = on;
  }
  setYin(on: boolean) {
    if (this.engine) this.engine.runYin = on;
  }

  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => void this.listeners.delete(l);
  }

  private onChunk(start: number, samples: Float32Array) {
    const ctx = this.ctx;
    if (!ctx || !this.engine) return;
    const t0 = performance.now();
    let peak = 0, e = 0;
    for (let i = 0; i < samples.length; i++) {
      const v = samples[i];
      this.raw[this.rawPos] = v;
      this.rawPos = (this.rawPos + 1) % this.raw.length;
      const a = Math.abs(v);
      if (a > peak) peak = a;
      e += v * v;
    }
    const r = this.engine.process(samples, start);
    let tuner: TunerReading | null = null;
    if (this.tuner && this.tunerOn) {
      if (r.onsets.length) this.tuner.pluck();
      for (const d of this.pendingDec) tuner = this.tuner.feed(d) ?? tuner;
    }
    this.pendingDec = [];
    const t1 = performance.now();
    this.cpu.push(t1 - t0);
    const end = start + samples.length;
    this.lastFrame = end / ctx.sampleRate;
    this.pipeline.push((ctx.currentTime - end / ctx.sampleRate) * 1000 + (t1 - t0));
    if (this.pipeline.length > 2000) this.pipeline.splice(0, 1000);
    if (this.cpu.length > 2000) this.cpu.splice(0, 1000);
    if (!this.paintPending) {
      this.paintPending = true;
      requestAnimationFrame(() => {
        this.paint.push(performance.now() - t1);
        if (this.paint.length > 500) this.paint.splice(0, 250);
        this.paintPending = false;
      });
    }
    const ev: ChunkEvent = { ...r, peak, rmsDb: 10 * Math.log10(e / samples.length + 1e-12), tuner };
    this.listeners.forEach((l) => l(ev));
  }

  /** Most recent `n` raw samples, oldest first. */
  latestRaw(n: number) {
    const out = new Float32Array(n);
    const L = this.raw.length;
    for (let i = 0; i < n; i++) out[i] = this.raw[(this.rawPos - n + i + L * 2) % L];
    return out;
  }
  latestDecimated(n: number) {
    const out = new Float32Array(n);
    const L = this.dec.length;
    for (let i = 0; i < n; i++) out[i] = this.dec[(this.decPos - n + i + L * 2) % L];
    return out;
  }

  /** Listen to `seconds` of silence: noise floor, mains hum, and set the gates. */
  async calibrate(seconds = 2): Promise<Calibration> {
    const sr = this.sampleRate;
    await new Promise((r) => setTimeout(r, seconds * 1000));
    const x = this.latestRaw(Math.min(this.raw.length, Math.round(sr * seconds)));
    let e = 0;
    for (let i = 0; i < x.length; i++) e += x[i] * x[i];
    const noiseDb = 10 * Math.log10(e / x.length + 1e-12);
    const h50 = Math.max(goertzelDb(x, 50, sr), goertzelDb(x, 100, sr), goertzelDb(x, 150, sr));
    const h60 = Math.max(goertzelDb(x, 60, sr), goertzelDb(x, 120, sr), goertzelDb(x, 180, sr));
    const humHz = h60 > h50 ? 60 : 50;
    const gateDb = Math.max(-75, noiseDb + 10);
    this.engine?.onsets.calibrate(x);
    if (this.engine) this.engine.gateDb = gateDb;
    this.calibration = { noiseDb, humDb: Math.max(h50, h60), humHz, gateDb };
    return this.calibration;
  }

  checkPowerChord(): PowerChordResult | null {
    return detectPowerChord(this.latestDecimated(4096), this.sampleRate / 2);
  }

  private clickBuffer(ctx: AudioContext, accent: boolean) {
    const sr = ctx.sampleRate;
    const len = Math.round(sr * 0.03);
    const b = ctx.createBuffer(1, len, sr);
    const d = b.getChannelData(0);
    const f = accent ? 2000 : 1500;
    for (let i = 0; i < len; i++) d[i] = Math.sin((2 * Math.PI * f * i) / sr) * Math.exp(-i / (sr * 0.004)) * 0.8;
    return b;
  }

  /** Schedule clicks; returns their context times (s). */
  scheduleClicks(times: number[], accentEvery = 4, audible = true) {
    const ctx = this.ctx;
    if (!ctx || !audible) return times;
    const a = this.clickBuffer(ctx, true), n = this.clickBuffer(ctx, false);
    times.forEach((t, i) => {
      const s = ctx.createBufferSource();
      s.buffer = i % accentEvery === 0 ? a : n;
      s.connect(ctx.destination);
      s.start(t);
    });
    return times;
  }

  /**
   * Loopback: play clicks out of the speaker and time when the mic hears them.
   * Round trip = output latency + input latency (+ the air gap, ~3 ms per metre).
   */
  async loopback(count = 6, gap = 0.5): Promise<{ roundTripMs: number[]; inputEstimateMs: number | null }> {
    const ctx = this.ctx;
    if (!ctx) throw new Error("not started");
    const t0 = ctx.currentTime + 0.3;
    const times = Array.from({ length: count }, (_, i) => t0 + i * gap);
    const heard: number[] = [];
    const off = this.subscribe((ev) => ev.onsets.forEach((o) => heard.push(o.frame / ctx.sampleRate)));
    this.scheduleClicks(times, 1);
    await new Promise((r) => setTimeout(r, (0.3 + count * gap + 0.4) * 1000));
    off();
    const rt: number[] = [];
    for (const t of times) {
      const h = heard.find((x) => x > t && x < t + 0.4);
      if (h != null) rt.push((h - t) * 1000);
    }
    const out = ((ctx.outputLatency || 0) + (ctx.baseLatency || 0)) * 1000;
    const med = rt.length ? [...rt].sort((a, b) => a - b)[Math.floor(rt.length / 2)] : NaN;
    return { roundTripMs: rt, inputEstimateMs: rt.length ? Math.max(0, med - out) : null };
  }

  latency(): LatencyInfo {
    const ctx = this.ctx;
    const tl = this.settings && "latency" in this.settings ? (this.settings as { latency?: number }).latency : undefined;
    return {
      sampleRate: this.sampleRate,
      baseLatencyMs: ctx?.baseLatency != null ? ctx.baseLatency * 1000 : null,
      outputLatencyMs: ctx && "outputLatency" in ctx && ctx.outputLatency ? ctx.outputLatency * 1000 : null,
      trackLatencyMs: tl != null ? tl * 1000 : null,
      chunkMs: (256 / this.sampleRate) * 1000,
      pitchWindowMs: this.engine?.windowMs ?? NaN,
      pipeline: stats(this.pipeline),
      cpu: stats(this.cpu),
      paint: { meanMs: stats(this.paint).meanMs },
    };
  }
}
