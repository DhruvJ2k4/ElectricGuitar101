// Runs the take analysis off the screen's thread: it can take several seconds on a phone.

import { analyseTake } from "../_dsp/take";

type Job = { rec: Float32Array; band: Float32Array; sampleRate: number };

self.onmessage = (ev: MessageEvent<Job>) => {
  const { rec, band, sampleRate } = ev.data;
  self.postMessage(analyseTake(rec, band, sampleRate));
};
