import { ensureAudio } from "./audio";

/**
 * Look-ahead beat scheduler ("A Tale of Two Clocks"): a coarse JS timer queues
 * events a little ahead on the precise AudioContext clock. The UI reads
 * `ctx.currentTime` in rAF and looks up which scheduled beat is sounding.
 */
export interface ScheduledBeat {
  index: number;
  time: number;
  secondsPerBeat: number;
}

export class BeatClock {
  private timer: number | null = null;
  private nextTime = 0;
  private nextIndex = 0;
  private readonly lookAhead = 0.12;
  readonly beats: ScheduledBeat[] = [];

  constructor(
    private getBpm: () => number,
    private onBeat: (beat: ScheduledBeat) => void,
  ) {}

  get running() {
    return this.timer !== null;
  }

  start(): boolean {
    const ac = ensureAudio();
    if (!ac) return false;
    this.stop();
    this.beats.length = 0;
    this.nextIndex = 0;
    // First beat a little ahead, so the picture (one React commit away) is ready for it.
    this.nextTime = ac.currentTime + 0.15;
    const pump = () => {
      // A throttled timer (background tab) must not fire a burst of late beats:
      // re-anchor the grid a little ahead of now instead.
      if (this.nextTime < ac.currentTime - 0.05) {
        const spb = 60 / Math.max(20, this.getBpm());
        const missed = Math.ceil((ac.currentTime + 0.03 - this.nextTime) / spb);
        this.nextTime += missed * spb;
        this.nextIndex += missed;
      }
      while (this.nextTime < ac.currentTime + this.lookAhead) {
        const spb = 60 / Math.max(20, this.getBpm());
        const beat = { index: this.nextIndex, time: this.nextTime, secondsPerBeat: spb };
        this.beats.push(beat);
        if (this.beats.length > 64) this.beats.shift();
        this.onBeat(beat);
        this.nextTime += spb;
        this.nextIndex += 1;
      }
    };
    pump();
    this.timer = window.setInterval(pump, 25);
    return true;
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  /** Beat sounding at audio time `now` (pass `audibleNow()`), or null before the first one. */
  current(now: number): ScheduledBeat | null {
    for (let i = this.beats.length - 1; i >= 0; i--) {
      if (this.beats[i].time <= now) return this.beats[i];
    }
    return null;
  }
}
