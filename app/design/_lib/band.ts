"use client";

import { ensureAudio, getMaster } from "./audio";

/**
 * Song mode's band, synthesised on device for the design preview: a rock kit
 * (kick, snare, closed hat) and a picked bass. W4 arrangements replace this with
 * real stems per song; the player only needs `playBandBeat()` per scheduled beat.
 */

let bus: GainNode | null = null;
let noise: AudioBuffer | null = null;

function out(ac: AudioContext) {
  if (!bus) {
    bus = ac.createGain();
    bus.gain.value = 0.7;
    bus.connect(getMaster()!);
  }
  return bus;
}

/** 0..1, the one "Band" slider. */
export function setBandLevel(v: number) {
  const ac = ensureAudio();
  if (!ac) return;
  out(ac).gain.setTargetAtTime(Math.max(0, Math.min(1, v)) * 0.9, ac.currentTime, 0.05);
}

function noiseBuf(ac: AudioContext) {
  if (noise && noise.sampleRate === ac.sampleRate) return noise;
  const len = ac.sampleRate;
  noise = ac.createBuffer(1, len, ac.sampleRate);
  const d = noise.getChannelData(0);
  let s = 11;
  for (let i = 0; i < len; i++) {
    s = (s * 16807) % 2147483647;
    d[i] = (s / 2147483647) * 2 - 1;
  }
  return noise;
}

function kick(ac: AudioContext, t: number) {
  const o = ac.createOscillator();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(46, t + 0.12);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.9, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g).connect(out(ac));
  o.start(t);
  o.stop(t + 0.34);
}

function snare(ac: AudioContext, t: number) {
  const n = ac.createBufferSource();
  n.buffer = noiseBuf(ac);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1800;
  bp.Q.value = 0.7;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  n.connect(bp).connect(g).connect(out(ac));
  n.start(t, Math.random() * 0.5);
  n.stop(t + 0.22);
  const body = ac.createOscillator();
  body.frequency.setValueAtTime(200, t);
  body.frequency.exponentialRampToValueAtTime(150, t + 0.08);
  const bg = ac.createGain();
  bg.gain.setValueAtTime(0.0001, t);
  bg.gain.exponentialRampToValueAtTime(0.3, t + 0.002);
  bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  body.connect(bg).connect(out(ac));
  body.start(t);
  body.stop(t + 0.12);
}

function hat(ac: AudioContext, t: number, open = false) {
  const n = ac.createBufferSource();
  n.buffer = noiseBuf(ac);
  const hp = ac.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 7500;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.16, t + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.25 : 0.045));
  n.connect(hp).connect(g).connect(out(ac));
  n.start(t, Math.random() * 0.5);
  n.stop(t + 0.3);
}

function bass(ac: AudioContext, t: number, freq: number, dur: number) {
  const o = ac.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = freq;
  const sub = ac.createOscillator();
  sub.type = "sine";
  sub.frequency.value = freq;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(900, t);
  lp.frequency.exponentialRampToValueAtTime(260, t + dur * 0.8);
  lp.Q.value = 1.2;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.32, t + 0.006);
  g.gain.setTargetAtTime(0.0001, t + dur * 0.85, 0.03);
  o.connect(lp);
  sub.connect(lp);
  lp.connect(g).connect(out(ac));
  o.start(t);
  sub.start(t);
  o.stop(t + dur + 0.2);
  sub.stop(t + dur + 0.2);
}

/**
 * One beat of a straight rock groove. `pos` is the beat in the bar (0-3);
 * `root` is the bass note in Hz (the part's note on that beat, an octave down).
 */
export function playBandBeat(
  when: number,
  spb: number,
  pos: number,
  root: number,
  layers: { drums?: boolean; bass?: boolean; extra?: boolean; kickOnly?: boolean } = { drums: true, bass: true },
) {
  const ac = ensureAudio();
  if (!ac) return;
  const b = pos % 4;
  if (layers.drums) {
    if (b === 0 || b === 2) kick(ac, when);
    if (layers.kickOnly) return;
    if (b === 2) kick(ac, when + spb * 0.5);
    if (b === 1 || b === 3) snare(ac, when);
    hat(ac, when, b === 3 && !!layers.extra);
    hat(ac, when + spb * 0.5);
    if (layers.extra) hat(ac, when + spb * 0.25);
  }
  // Bass: eighth-note pulse on the root, the rock default.
  if (layers.bass) {
    bass(ac, when, root, spb * 0.48);
    bass(ac, when + spb * 0.5, root, spb * 0.45);
  }
}
