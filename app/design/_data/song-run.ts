/**
 * Song mode's run: the sections of a song-day play-through, each with the band
 * layers that play and a cue line. Same shape as `arrangement.run` in
 * content/songs/<id>.json (W4, feat/song-arrangements). This sample is written for
 * the Low E Stomp so the design preview can show a run without a licensed song;
 * W5 reads the real run from the song file.
 */
export type BandLayer = "drums" | "bass" | "guitar2" | "extra";
export interface RunSection {
  section: string;
  /** Times through the part (one pass = the whole exercise). */
  repeats: number;
  layers: BandLayer[];
  cue?: string;
  /** A big moment: the band stops for this section, then lands with you. */
  stop?: boolean;
  /** Drums play the kick only (a sparse intro). */
  kickOnly?: boolean;
}

export const SAMPLE_RUN: RunSection[] = [
  { section: "Intro", repeats: 1, layers: ["drums"], kickOnly: true, cue: "Just you and the kick" },
  { section: "Riff", repeats: 2, layers: ["drums", "bass"], cue: "Bass doubles you" },
  { section: "Break", repeats: 1, layers: [], cue: "Band drops out. Keep going", stop: true },
  { section: "Outro", repeats: 2, layers: ["drums", "bass", "extra"], cue: "Everyone lands with you" },
];

/** Section playing on pass `n` (0-based); the run repeats if the step is longer. */
export function runAt(run: RunSection[], n: number): { index: number; section: RunSection } {
  const total = run.reduce((a, s) => a + s.repeats, 0);
  let k = n % total;
  for (let i = 0; i < run.length; i++) {
    if (k < run[i].repeats) return { index: i, section: run[i] };
    k -= run[i].repeats;
  }
  return { index: 0, section: run[0] };
}
