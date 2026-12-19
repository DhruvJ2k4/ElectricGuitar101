import type { WorldId } from "../_theme/worlds";

/**
 * Concept-preview sample data. Real-song entries are the candidates listed in
 * docs/curriculum/map.md: unverified, unlicensed, dev only. We show no tab,
 * lyrics or tempo for them until someone checks the part against the recording.
 * Originals and public-domain tunes have draft tempos set by us.
 */
export type Licence = "original" | "public-domain" | "candidate";
export type Rung = "lesson" | "riff" | "power" | "open" | "lead" | "boss";

export interface Song {
  title: string;
  /** Artist (real songs), composer (public domain) or "Original". */
  by: string;
  part?: string;
  licence: Licence;
  rung: Rung;
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** Target tempo for the Stage tier. Undefined for unchecked candidates. */
  bpm?: number;
  skills: string[];
}

export const RUNGS: Record<Rung, { name: string; days: string }> = {
  lesson: { name: "Lesson song", days: "Day 3" },
  riff: { name: "Riff song stage", days: "Day 7–10" },
  power: { name: "Power-chord stage", days: "Day 21–30" },
  open: { name: "Open-chord stage", days: "Day 45–60" },
  lead: { name: "Lead basics", days: "After day 60" },
  boss: { name: "Boss stage", days: "Day 75–90" },
};

export const LICENCE_LABEL: Record<Licence, string> = {
  original: "Original, ready to play",
  "public-domain": "Public domain, ready to play",
  candidate: "Candidate, part not checked",
};

const RIFF = ["Single notes", "One finger per fret"];
const POWER = ["Power chords", "Palm muting"];
const OPEN = ["Open chords", "Strumming", "Chord changes"];

export const LIBRARY: Record<WorldId, Song[]> = {
  "bombay-fuzz": [
    { title: "Monsoon Riff", by: "Written for the app", licence: "original", rung: "riff", difficulty: 1, bpm: 90, skills: [...RIFF, "Alternate picking"] },
    { title: "Dhoom Pichak Dhoom", by: "Euphoria", part: "intro", licence: "candidate", rung: "riff", difficulty: 2, skills: RIFF },
    { title: "Sinbad the Sailor", by: "Rock On!!", part: "riff", licence: "candidate", rung: "riff", difficulty: 2, skills: RIFF },
    { title: "Rock On!!", by: "Rock On!!", part: "title track", licence: "candidate", rung: "power", difficulty: 3, skills: POWER },
    { title: "Sayonee", by: "Junoon", licence: "candidate", rung: "power", difficulty: 3, skills: POWER },
    { title: "Kun Faya Kun", by: "Rockstar", licence: "candidate", rung: "open", difficulty: 3, skills: OPEN },
    { title: "Pichle Saat Dinon Mein", by: "Rock On!!", licence: "candidate", rung: "open", difficulty: 3, skills: OPEN },
    { title: "Tum Se Hi", by: "Jab We Met", licence: "candidate", rung: "open", difficulty: 3, skills: OPEN },
    { title: "Saadda Haq", by: "Rockstar, A.R. Rahman", part: "arrangement to be decided", licence: "candidate", rung: "boss", difficulty: 5, skills: ["Riff", "Power chords", "Fill"] },
  ],
  arena: [
    { title: "Low E Stomp", by: "Written for the app", licence: "original", rung: "lesson", difficulty: 1, bpm: 60, skills: ["One finger per fret", "Play with click"] },
    { title: "Ode to Joy", by: "Beethoven", part: "low strings", licence: "public-domain", rung: "riff", difficulty: 1, bpm: 84, skills: RIFF },
    { title: "Smoke on the Water", by: "Deep Purple", part: "single-note version", licence: "candidate", rung: "riff", difficulty: 2, skills: RIFF },
    { title: "Three Chord Town", by: "Written for the app (working title)", licence: "original", rung: "power", difficulty: 2, bpm: 100, skills: POWER },
    { title: "Knockin' on Heaven's Door", by: "Bob Dylan", licence: "candidate", rung: "open", difficulty: 2, skills: OPEN },
    { title: "Headliner", by: "Written for the app (working title)", licence: "original", rung: "boss", difficulty: 5, bpm: 112, skills: ["Riff", "Power chords", "Fill"] },
  ],
  iron: [
    { title: "Anvil", by: "Written for the app (working title)", licence: "original", rung: "power", difficulty: 2, bpm: 96, skills: ["Palm muting", "Low E chugs"] },
    { title: "Iron Man", by: "Black Sabbath", part: "main riff", licence: "candidate", rung: "power", difficulty: 3, skills: POWER },
    { title: "Gallop Drill", by: "Written for the app (working title)", licence: "original", rung: "power", difficulty: 3, bpm: 88, skills: ["Palm muting", "Down-down-up gallop"] },
    { title: "Ember", by: "Written for the app (working title)", licence: "original", rung: "boss", difficulty: 4, bpm: 120, skills: ["Power chords", "Palm muting", "Noise control"] },
  ],
  "juke-joint": [
    { title: "Night Bus Shuffle", by: "Written for the app (working title)", part: "12-bar in A", licence: "original", rung: "power", difficulty: 2, bpm: 80, skills: ["Shuffle feel", "Power chords"] },
    { title: "Oh! Susanna", by: "Stephen Foster", licence: "public-domain", rung: "open", difficulty: 2, bpm: 100, skills: OPEN },
    { title: "Amazing Grace", by: "Traditional", part: "3/4 time", licence: "public-domain", rung: "open", difficulty: 3, bpm: 72, skills: [...OPEN.slice(0, 2), "3/4 time"] },
    { title: "Scarborough Fair", by: "Traditional", licence: "public-domain", rung: "open", difficulty: 3, bpm: 96, skills: [...OPEN.slice(0, 2), "3/4 time"] },
    { title: "Slow Burn", by: "Written for the app (working title)", part: "slow blues in E", licence: "original", rung: "lead", difficulty: 4, bpm: 60, skills: ["Bends", "Vibrato", "Box 1 pentatonic"] },
  ],
  "fuzz-zine": [
    { title: "Seven Nation Army", by: "The White Stripes", licence: "candidate", rung: "riff", difficulty: 1, skills: RIFF },
    { title: "Photocopy", by: "Written for the app (working title)", licence: "original", rung: "riff", difficulty: 2, bpm: 110, skills: [...RIFF, "Fuzz on"] },
    { title: "A Horse with No Name", by: "America", licence: "candidate", rung: "open", difficulty: 2, skills: OPEN },
    { title: "Smells Like Teen Spirit", by: "Nirvana", part: "slowed down", licence: "candidate", rung: "power", difficulty: 3, skills: POWER },
    { title: "Tape Hiss", by: "Written for the app (working title)", licence: "original", rung: "power", difficulty: 3, bpm: 128, skills: POWER },
  ],
};

/** Slow / Steady / Stage tier tempos (60%, 80%, 100% of target), per docs/game-design.md. */
export function tierTempos(bpm: number) {
  return { slow: Math.round(bpm * 0.6), steady: Math.round(bpm * 0.8), stage: bpm };
}
