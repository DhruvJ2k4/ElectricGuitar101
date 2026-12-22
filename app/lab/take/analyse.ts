import type { analyseTake } from "../_dsp/take";

export type Analysed = ReturnType<typeof analyseTake>;

/** Analyse a take in a worker. The inputs are copied, so the caller keeps its own. */
export function analyse(rec: Float32Array, band: Float32Array, sampleRate: number): Promise<Analysed> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL("./analyse.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (ev: MessageEvent<Analysed>) => {
      resolve(ev.data);
      w.terminate();
    };
    w.onerror = (ev) => {
      reject(new Error(ev.message || "the measuring step failed"));
      w.terminate();
    };
    w.postMessage({ rec, band, sampleRate });
  });
}
