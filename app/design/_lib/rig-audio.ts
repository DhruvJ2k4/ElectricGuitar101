import { ensureAudio, getMaster, pluck, stringFreq } from "./audio";

/**
 * A tiny Web Audio rig: guitar (volume, tone, pickup) → drive pedal → delay pedal →
 * amp (gain, bass, mid, treble, reverb, volume) → speaker roll-off. Values are 0–10
 * like the knobs. Built lazily on the first gesture.
 */
export interface RigState {
  guitarVol: number;
  guitarTone: number;
  /** 0 = neck … 1 = bridge */
  pickup: number;
  /** Single coils are bright and glassy; humbuckers are thicker, louder, darker. */
  pickupKind?: "single" | "hum";
  /** Two pickups at once (in-between positions): a scooped, hollow "quack". */
  pickupBlend?: boolean;
  driveOn: boolean;
  drive: number;
  driveTone: number;
  driveLevel: number;
  delayOn: boolean;
  delayTime: number;
  delayRepeats: number;
  delayMix: number;
  gain: number;
  bass: number;
  mid: number;
  treble: number;
  reverb: number;
  volume: number;
}

interface Nodes {
  input: GainNode;
  pickupBody: BiquadFilterNode;
  pickupBright: BiquadFilterNode;
  guitarTone: BiquadFilterNode;
  driveShaper: WaveShaperNode;
  driveTone: BiquadFilterNode;
  driveLevel: GainNode;
  driveDry: GainNode;
  driveWet: GainNode;
  delay: DelayNode;
  feedback: GainNode;
  delayWet: GainNode;
  preShaper: WaveShaperNode;
  bass: BiquadFilterNode;
  mid: BiquadFilterNode;
  treble: BiquadFilterNode;
  reverbWet: GainNode;
  out: GainNode;
}

let nodes: Nodes | null = null;

function curve(amount: number): Float32Array<ArrayBuffer> {
  const n = 1024;
  const c = new Float32Array(new ArrayBuffer(n * 4));
  const k = amount;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    c[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
  }
  return c;
}

function impulse(ac: AudioContext, seconds = 1.8): AudioBuffer {
  const len = Math.floor(ac.sampleRate * seconds);
  const b = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return b;
}

function build(): Nodes | null {
  const ac = ensureAudio();
  const master = getMaster();
  if (!ac || !master) return null;
  if (nodes) return nodes;
  const n: Nodes = {
    input: ac.createGain(),
    pickupBody: ac.createBiquadFilter(),
    pickupBright: ac.createBiquadFilter(),
    guitarTone: ac.createBiquadFilter(),
    driveShaper: ac.createWaveShaper(),
    driveTone: ac.createBiquadFilter(),
    driveLevel: ac.createGain(),
    driveDry: ac.createGain(),
    driveWet: ac.createGain(),
    delay: ac.createDelay(1.5),
    feedback: ac.createGain(),
    delayWet: ac.createGain(),
    preShaper: ac.createWaveShaper(),
    bass: ac.createBiquadFilter(),
    mid: ac.createBiquadFilter(),
    treble: ac.createBiquadFilter(),
    reverbWet: ac.createGain(),
    out: ac.createGain(),
  };
  n.guitarTone.type = "lowpass";
  n.pickupBody.type = "peaking";
  n.pickupBody.frequency.value = 700;
  n.pickupBody.Q.value = 0.9;
  n.pickupBright.type = "highshelf";
  n.pickupBright.frequency.value = 3000;
  n.driveTone.type = "lowpass";
  n.driveShaper.oversample = "2x";
  n.preShaper.oversample = "2x";
  n.bass.type = "lowshelf";
  n.bass.frequency.value = 140;
  n.mid.type = "peaking";
  n.mid.frequency.value = 750;
  n.mid.Q.value = 0.9;
  n.treble.type = "highshelf";
  n.treble.frequency.value = 2800;
  const cab = ac.createBiquadFilter();
  cab.type = "lowpass";
  cab.frequency.value = 5200;
  const verb = ac.createConvolver();
  verb.buffer = impulse(ac);

  // guitar: pickup voicing, then the tone knob
  n.input.connect(n.pickupBody).connect(n.pickupBright).connect(n.guitarTone);
  // drive: parallel dry / wet so "off" is a clean bypass
  const driveBus = ac.createGain();
  n.guitarTone.connect(n.driveDry).connect(driveBus);
  n.guitarTone.connect(n.driveShaper).connect(n.driveTone).connect(n.driveLevel).connect(n.driveWet).connect(driveBus);
  // delay: dry always, wet + feedback when on
  const delayBus = ac.createGain();
  driveBus.connect(delayBus);
  driveBus.connect(n.delay);
  n.delay.connect(n.feedback).connect(n.delay);
  n.delay.connect(n.delayWet).connect(delayBus);
  // amp
  delayBus.connect(n.preShaper).connect(n.bass).connect(n.mid).connect(n.treble);
  const ampBus = ac.createGain();
  n.treble.connect(ampBus);
  n.treble.connect(verb).connect(n.reverbWet).connect(ampBus);
  ampBus.connect(cab).connect(n.out).connect(master);
  nodes = n;
  return n;
}

export function applyRig(s: RigState) {
  const n = nodes;
  if (!n) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime;
  const set = (p: AudioParam, v: number) => p.setTargetAtTime(v, t, 0.03);
  const hum = s.pickupKind === "hum";
  set(n.input.gain, (s.guitarVol / 10) * (hum ? 1.15 : 0.9));
  if (s.pickupBlend) {
    set(n.pickupBody.frequency, 1100);
    set(n.pickupBody.Q, 1.3);
    set(n.pickupBody.gain, -7);
    set(n.pickupBright.gain, 2);
  } else {
    set(n.pickupBody.frequency, 700);
    set(n.pickupBody.Q, 0.9);
    set(n.pickupBody.gain, hum ? 4 : -1);
    set(n.pickupBright.gain, hum ? -5 : 3);
  }
  set(n.guitarTone.frequency, 700 + Math.pow(s.guitarTone / 10, 2) * 11000);
  n.driveShaper.curve = curve(2 + s.drive * 9);
  set(n.driveTone.frequency, 1200 + s.driveTone * 650);
  set(n.driveLevel.gain, (s.driveLevel / 10) * 0.55);
  set(n.driveDry.gain, s.driveOn ? 0 : 1);
  set(n.driveWet.gain, s.driveOn ? 1 : 0);
  set(n.delay.delayTime, 0.08 + (s.delayTime / 10) * 0.6);
  set(n.feedback.gain, s.delayOn ? (s.delayRepeats / 10) * 0.7 : 0);
  set(n.delayWet.gain, s.delayOn ? (s.delayMix / 10) * 0.8 : 0);
  n.preShaper.curve = curve(s.gain * 3.5);
  set(n.bass.gain, (s.bass - 5) * 2.4);
  set(n.mid.gain, (s.mid - 5) * 2.4);
  set(n.treble.gain, (s.treble - 5) * 2.4);
  set(n.reverbWet.gain, (s.reverb / 10) * 0.6);
  set(n.out.gain, (s.volume / 10) * (0.9 / (1 + s.gain * 0.12)));
}

/** Strum an E5 power chord (or one open low E) through the rig. */
export function playThroughRig(s: RigState, what: "chord" | "note" | "riff") {
  const n = build();
  if (!n) return;
  applyRig(s);
  const ac = ensureAudio()!;
  const t = ac.currentTime + 0.02;
  const tone = 0.15 + s.pickup * 0.8;
  if (what === "note") {
    pluck(stringFreq(6), { destination: n.input, tone, gain: 0.8, when: t });
  } else if (what === "chord") {
    // E5: low E open, A string fret 2, D string fret 2
    [
      [6, 0],
      [5, 2],
      [4, 2],
    ].forEach(([str, fret], i) => pluck(stringFreq(str, fret), { destination: n.input, tone, gain: 0.7, when: t + i * 0.018 }));
  } else {
    // Low E Stomp, first bar: 0 0 3 0
    [0, 0, 3, 0, 2, 0, 3, 0].forEach((fret, i) =>
      pluck(stringFreq(6, fret), { destination: n.input, tone, gain: 0.75, when: t + i * 0.32, seconds: 1 }),
    );
  }
}
