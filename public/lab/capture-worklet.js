// W1 spike: forwards mic samples to the main thread in 256-frame chunks
// (5.3 ms at 48 kHz) with the absolute frame index of the first sample.
// Throwaway lab code, not production.
class Capture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.size = 256;
    this.buf = new Float32Array(this.size);
    this.fill = 0;
    this.start = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    if (this.fill === 0) this.start = currentFrame;
    // Down-mix: an audio interface often puts the guitar on channel 1 only, so we take
    // the louder of the two channels per block instead of averaging (which costs 6 dB).
    let src = ch;
    const ch2 = inputs[0][1];
    if (ch2) {
      let a = 0, b = 0;
      for (let i = 0; i < ch.length; i++) { a += ch[i] * ch[i]; b += ch2[i] * ch2[i]; }
      if (b > a) src = ch2;
    }
    let i = 0;
    while (i < src.length) {
      const n = Math.min(src.length - i, this.size - this.fill);
      this.buf.set(src.subarray(i, i + n), this.fill);
      this.fill += n;
      i += n;
      if (this.fill === this.size) {
        this.port.postMessage({ start: this.start, samples: this.buf }, [this.buf.buffer]);
        this.buf = new Float32Array(this.size);
        this.fill = 0;
        this.start = currentFrame + i;
      }
    }
    return true;
  }
}
registerProcessor("w1-capture", Capture);
