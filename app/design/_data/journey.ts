import type { WorldId } from "../_theme/worlds";

/**
 * Concept-preview journey: phases → chapters → lessons, each chapter closing on
 * a song keystone. Lesson titles for L0-01 … L1-03 come from content/lessons;
 * the rest are draft titles taken from the skills in docs/curriculum/map.md and
 * will be replaced by real lessons as they're written. Keystone songs are
 * originals or public domain only (see _data/library.ts).
 */
export type LessonState = "done" | "current" | "open";

export interface JourneyLesson {
  id: string;
  title: string;
  minutes: number;
  state: LessonState;
}

export interface Chapter {
  id: string;
  n: number;
  title: string;
  lessons: JourneyLesson[];
  song: { title: string; world: WorldId; by: string };
}

export interface Phase {
  id: string;
  n: number;
  title: string;
  days: string;
  chapters: Chapter[];
}

const open = (id: string, title: string, minutes = 22): JourneyLesson => ({ id, title, minutes, state: "open" });

export const PHASES: Phase[] = [
  {
    id: "p1",
    n: 1,
    title: "First sounds",
    days: "Days 1–10",
    chapters: [
      {
        id: "c1",
        n: 1,
        title: "Plug in and play",
        lessons: [
          { id: "L0-01", title: "Plug in, get a clean sound, tune up", minutes: 21, state: "done" },
          { id: "L0-02", title: "Open strings on demand", minutes: 23, state: "done" },
          { id: "L1-01", title: "First fretted notes, on the click", minutes: 24, state: "current" },
          open("L1-02", "Down-up: alternate picking", 23),
        ],
        song: { title: "Low E Stomp", world: "arena", by: "Original" },
      },
      {
        id: "c2",
        n: 2,
        title: "Your first riff",
        lessons: [
          open("L1-03", "Cross strings: your first riff", 24),
          open("L1-04", "Frets 0 to 5"),
          open("L1-05", "Quiet strings you aren't playing"),
          open("L1-06", "Play a riff to the end"),
        ],
        song: { title: "Monsoon Riff", world: "bombay-fuzz", by: "Original" },
      },
    ],
  },
  {
    id: "p2",
    n: 2,
    title: "Power chords",
    days: "Days 11–30",
    chapters: [
      {
        id: "c3",
        n: 3,
        title: "Two-note power",
        lessons: [open("L2-01", "Your first power chord"), open("L2-02", "Move it along the string"), open("L2-03", "Fifth-string roots"), open("L2-04", "Switch between roots")],
        song: { title: "Three Chord Town", world: "arena", by: "Original" },
      },
      {
        id: "c4",
        n: 4,
        title: "Palm muting",
        lessons: [open("L2-05", "Where the palm sits"), open("L2-06", "Chugs on the click"), open("L2-07", "Crunch, then check"), open("L2-08", "Accents and stops")],
        song: { title: "Anvil", world: "iron", by: "Original" },
      },
    ],
  },
  {
    id: "p3",
    n: 3,
    title: "Open chords",
    days: "Days 31–60",
    chapters: [
      {
        id: "c5",
        n: 5,
        title: "First shapes",
        lessons: [open("L3-01", "Em and Am"), open("L3-02", "Let the open strings ring"), open("L3-03", "Down-strums on the beat"), open("L3-04", "E, A and D")],
        song: { title: "Oh! Susanna", world: "juke-joint", by: "Stephen Foster" },
      },
    ],
  },
];

export interface SideQuest {
  title: string;
  minutes: number;
  /** What it trains, in a few words. */
  skill: string;
}

/** Today's rotation: short, picked from what the learner has already met. */
export const SIDE_QUESTS: SideQuest[] = [
  { title: "Name the six strings", minutes: 3, skill: "String names" },
  { title: "Spider climb at 66 BPM", minutes: 5, skill: "One finger per fret" },
  { title: "Tune the low E by ear", minutes: 4, skill: "Tuning" },
];

export const CURRENT = (() => {
  for (const p of PHASES)
    for (const c of p.chapters) {
      const i = c.lessons.findIndex((l) => l.state === "current");
      if (i >= 0) return { phase: p, chapter: c, lesson: c.lessons[i], index: i };
    }
  throw new Error("No current lesson in sample journey");
})();
