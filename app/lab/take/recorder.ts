// Records the mic while the band plays, both on one AudioContext clock.
// Rough lab code for the "can a phone play the band and record the guitar?" test.
// Samples stay in this tab's memory. Nothing is saved or sent.

import { BPM, renderBand, TOTAL_BARS, barSeconds } from "../_dsp/band-loop";

/** Newer browsers take "all" (cancel everything the device plays); older ones only true/false. */
type AudioConstraints = Omit<MediaTrackConstraints, "echoCancellation"> & { echoCancellation?: boolean | string };
type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

export type RawTake = {
  rec: Float32Array;
  band: Float32Array;
  sampleRate: number;
  mic: string;
  track: { echoCancellation?: unknown; noiseSuppression?: unknown; autoGainControl?: unknown; channelCount?: number };
  /** What the browser says about its own output delay. Often missing or wrong. */
  reportedOutputMs: number;
  /** Samples the browser failed to deliver. Anything over 0 can be heard as a click or a jump. */
  lostSamples: number;
};

/** iPhone only: says whether we are recording or just playing, so playback gets its volume back. */
function setSession(type: "play-and-record" | "playback") {
  const s = (navigator as AudioSessionNavigator).audioSession;
  if (!s) return;
  try {
    s.type = type;
  } catch {
    // Older iPhones have no such switch. Playback then stays as loud as the phone allows.
  }
}

export async function listMics() {
  const all = await navigator.mediaDevices.enumerateDevices();
  return all.filter((d) => d.kind === "audioinput" && d.deviceId);
}

export type RecordOptions = {
  deviceId?: string;
  /** Let the device subtract its own speaker sound. */
  echoRemoval: boolean;
  /** Seconds of backing heard so far, as far as the browser reports its output delay. Called on every frame. */
  onTime: (seconds: number) => void;
  signal: AbortSignal;
};

export async function recordTake(o: RecordOptions): Promise<RawTake> {
  setSession("play-and-record");
  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;
  let raf = 0;
  try {
    const audio: AudioConstraints = {
      deviceId: o.deviceId ? { exact: o.deviceId } : undefined,
      echoCancellation: o.echoRemoval ? "all" : false,
      noiseSuppression: false,
      autoGainControl: false,
    };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: audio as MediaTrackConstraints });
    } catch (e) {
      if (!o.echoRemoval || !(e instanceof Error) || !/TypeError|Overconstrained/.test(e.name)) throw e;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { ...audio, echoCancellation: true } as MediaTrackConstraints,
      });
    }
    ctx = new AudioContext({ latencyHint: "interactive" });
    await ctx.audioWorklet.addModule("/lab/capture-worklet.js");
    if (ctx.state !== "running") await ctx.resume();
    o.signal.throwIfAborted();

    const sr = ctx.sampleRate;
    const band = renderBand(sr);
    const buffer = ctx.createBuffer(1, band.length, sr);
    buffer.copyToChannel(band as Float32Array<ArrayBuffer>, 0);
    const player = ctx.createBufferSource();
    player.buffer = buffer;
    player.connect(ctx.destination);

    const mic = ctx.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(ctx, "w1-capture", { numberOfInputs: 1, numberOfOutputs: 1, channelCountMode: "max" });
    const mute = ctx.createGain();
    mute.gain.value = 0;
    mic.connect(node).connect(mute).connect(ctx.destination); // keeps the node running

    // Start on a whole sample so frame numbers and band samples line up exactly.
    const startFrame = Math.ceil((ctx.currentTime + 0.5) * sr);
    const startTime = startFrame / sr;
    const total = Math.round(TOTAL_BARS * barSeconds * sr);
    const rec = new Float32Array(total);
    let got = 0;
    let firstFrame = Infinity;

    const running = ctx;
    const done = new Promise<void>((resolve, reject) => {
      o.signal.addEventListener("abort", () => reject(o.signal.reason), { once: true });
      stream!.getAudioTracks()[0].addEventListener("ended", () => reject(new Error("the microphone was disconnected")), { once: true });
      running.addEventListener("statechange", () => {
        if (running.state !== "running") reject(new Error("another app or a call paused the sound"));
      });
      node.port.onmessage = (ev: MessageEvent<{ start: number; samples: Float32Array }>) => {
        const at = ev.data.start - startFrame;
        const s = ev.data.samples;
        for (let i = Math.max(0, -at); i < s.length && at + i < total; i++) {
          rec[at + i] = s[i];
          got++;
        }
        firstFrame = Math.min(firstFrame, ev.data.start);
        if (at + s.length >= total) resolve();
      };
    });
    player.start(startTime);

    const tick = () => {
      o.onTime(running.currentTime - (running.outputLatency || 0) - startTime);
      raf = requestAnimationFrame(tick);
    };
    tick();
    await done;
    const reportedOutputMs = ((running.baseLatency || 0) + (running.outputLatency || 0)) * 1000;
    const t = stream.getAudioTracks()[0];
    const st = t.getSettings();
    return {
      rec,
      band,
      sampleRate: sr,
      mic: t.label || "unnamed mic",
      track: {
        echoCancellation: st.echoCancellation,
        noiseSuppression: st.noiseSuppression,
        autoGainControl: st.autoGainControl,
        channelCount: st.channelCount,
      },
      reportedOutputMs,
      lostSamples: total - got,
    };
  } finally {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    await ctx?.close().catch(() => {});
    setSession("playback");
  }
}

/** Plays one buffer at a time. Opening a fresh context after recording gives iPhones their volume back. */
export class TakePlayer {
  private ctx: AudioContext | null = null;
  private src: AudioBufferSourceNode | null = null;

  async play(samples: Float32Array, sampleRate: number, onEnd: () => void, fromSeconds = 0) {
    this.stop();
    this.ctx ??= new AudioContext();
    const ctx = this.ctx;
    const b = ctx.createBuffer(1, samples.length, sampleRate);
    b.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.onended = () => {
      if (this.src !== s) return;
      this.src = null;
      onEnd();
    };
    this.src = s;
    await ctx.resume();
    if (this.src === s) s.start(0, fromSeconds);
  }
  stop() {
    const s = this.src;
    this.src = null;
    try {
      s?.stop();
    } catch {
      // It had not started yet.
    }
  }
  async close() {
    this.stop();
    await this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}

export const secondsPerBeat = 60 / BPM;
