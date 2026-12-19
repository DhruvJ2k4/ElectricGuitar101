/**
 * Concept-preview journey: a tour route, city to city (Dhruv, D2), on two routes
 * (Dhruv, 2026-12-19): the **Western route** and the **Hindi route**. Each chapter's
 * city fits its song's story or vibe; where a chapter has no Hindi pick yet (Ch 6–7)
 * the Hindi route shares the Western stop. Cities are art and mood only: nothing in
 * a lesson depends on them.
 *
 * Phases are venues (Bedroom → Garage → Club → Stage → Arena); inside a chapter
 * there are five lessons, then the song day. Songs, cities and vibes come from the
 * song-picks Summary table (batch S1, all starred picks). Lesson ids L0-01 … L1-03
 * match content/lessons; every other lesson title is a draft from docs/curriculum/map.md.
 * Every famous song is `unlicensed-dev-only` until licensing is settled (founder call);
 * each chapter keeps an original or public-domain fallback.
 */

import type { CityFile } from "../_theme/art";

export type Venue = "bedroom" | "garage" | "club" | "stage" | "arena";
export type Licence = "unlicensed-dev-only" | "original" | "public-domain";
export type LessonState = "done" | "current" | "open";
export type ChapterState = "done" | "current" | "ahead";
export type Route = "western" | "hindi";

export const ROUTES: { id: Route; name: string }[] = [
  { id: "western", name: "Western" },
  { id: "hindi", name: "Hindi" },
];

/** How the drawn city scene is built (used until the city's art exists). */
export type Skyline = "towers" | "rain-city" | "lake-mountains" | "rowhouses" | "chimneys" | "mesas" | "hills-palms" | "coast" | "domes" | "rooftops";

export interface City {
  name: string;
  /** Art file slug: public/art/cities/<slug>.webp */
  slug: CityFile;
  /** One line on the look, from the song's mood. Used for the art prompt and alt text. */
  vibe: string;
  /** Sky (top) and light (horizon glow) for the drawn scene. */
  sky: string;
  light: string;
  skyline: Skyline;
}

export interface Song {
  title: string;
  by: string;
  licence: Licence;
  /** Gain dial, 1–10, for the simplified arrangement at Slow tier. */
  gain: number;
  /** Arranged from a vocal hook rather than a guitar part (Ch 1–2 Hindi). */
  arranged?: boolean;
}

/** One chapter's stop on one route. */
export interface Stop {
  song: Song;
  city: City;
}

export interface JourneyLesson {
  id: string;
  title: string;
  minutes: number;
}

export interface Chapter {
  id: string;
  n: number;
  title: string;
  lessons: JourneyLesson[];
  /** Western stop (also the default song and city). */
  song: Song;
  city: City;
  /** Hindi stop; null = no verified Hindi pick yet, the Hindi route shares the Western stop. */
  hindi: Stop | null;
  /** Licensed fallback so a beta build is never blocked. */
  fallback: string;
}

export interface Phase {
  id: string;
  n: number;
  venue: Venue;
  title: string;
  /** What the phase teaches, in a few words. */
  skill: string;
  chapters: Chapter[];
  /** Arena: shown as a teaser, no chapters yet. */
  later?: boolean;
}

const L = (id: string, title: string, minutes = 22): JourneyLesson => ({ id, title, minutes });
const dev = (title: string, by: string, gain: number, arranged = false): Song => ({ title, by, licence: "unlicensed-dev-only", gain, ...(arranged ? { arranged } : {}) });
const city = (name: string, slug: CityFile, vibe: string, skyline: Skyline, sky: string, light: string): City => ({ name, slug, vibe, skyline, sky, light });

export const PHASES: Phase[] = [
  {
    id: "p1",
    n: 1,
    venue: "bedroom",
    title: "Bedroom",
    skill: "Plug in, first riffs",
    chapters: [
      {
        id: "c1",
        n: 1,
        title: "First Sound",
        lessons: [
          L("L0-01", "Plug in, get a clean sound, tune up", 21),
          L("L0-02", "Open strings on demand", 23),
          L("L1-01", "First fretted notes, on the click", 24),
          L("C1-04", "Frets 3 and 5 on the low E"),
          L("C1-05", "The riff, slowly, on one string"),
        ],
        song: dev("Seven Nation Army", "The White Stripes", 1),
        city: city("Detroit", "detroit", "Gritty brick garage, stadium-chant thump", "towers", "#140608", "#e0202e"),
        hindi: {
          song: dev("Dhoom Machale (hook)", "Dhoom (Pritam)", 1, true),
          city: city("Goa", "goa", "Coastal highway at night, superbike headlights", "coast", "#050a10", "#ffd27a"),
        },
        fallback: "Ode to Joy (public domain)",
      },
      {
        id: "c2",
        n: 2,
        title: "Riffs in Time",
        lessons: [
          L("L1-02", "Down-up: alternate picking", 23),
          L("L1-03", "Cross strings: your first riff", 24),
          L("C2-03", "Lock to the click"),
          L("C2-04", "Quiet the strings you aren't playing"),
          L("C2-05", "Frets 0 to 5"),
        ],
        song: dev("Come As You Are", "Nirvana", 2),
        city: city("Aberdeen, WA", "aberdeen", "Rain, grey sea, a murky chorus-pedal shimmer", "rain-city", "#070c0e", "#5fa8a0"),
        hindi: {
          song: dev("Pehla Nasha (melody)", "Jo Jeeta Wohi Sikandar (Jatin–Lalit)", 2, true),
          city: city("Mussoorie", "mussoorie", "Misty hill station, first crush", "lake-mountains", "#0a0d10", "#9fc3d6"),
        },
        fallback: "Monsoon Riff (original)",
      },
    ],
  },
  {
    id: "p2",
    n: 2,
    venue: "garage",
    title: "Garage",
    skill: "Power chords and muting",
    chapters: [
      {
        id: "c3",
        n: 3,
        title: "Two-Finger Thunder",
        lessons: [L("C3-01", "Your first power chord"), L("C3-02", "Slide it along the string"), L("C3-03", "Crunch: set the gain"), L("C3-04", "Gain staging, then check"), L("C3-05", "Three shapes, one riff")],
        song: dev("Smoke on the Water", "Deep Purple", 2),
        city: city("Montreux", "montreux", "Smoke over the lake, fire on the water", "lake-mountains", "#0b0806", "#ff7a1a"),
        hindi: {
          song: dev("Saadda Haq (intro)", "Rockstar (A. R. Rahman)", 2),
          city: city("Delhi", "delhi-north-campus", "North Campus: rebellion starting to simmer", "rooftops", "#0e0806", "#ff6a2a"),
        },
        fallback: "Original 3-chord riff",
      },
      {
        id: "c4",
        n: 4,
        title: "Chug",
        lessons: [L("C4-01", "Where the palm sits"), L("C4-02", "Eighth-note chugs on the click"), L("C4-03", "Fifth-string roots"), L("C4-04", "Muted, then open"), L("C4-05", "The push before the beat")],
        song: dev("You Really Got Me", "The Kinks", 3),
        city: city("North London", "north-london", "A 60s mod club, a torn amp speaker", "rowhouses", "#0a0a10", "#f2b134"),
        hindi: {
          song: dev("Rock On!!", "Rock On!! (Shankar–Ehsaan–Loy)", 3),
          city: city("Mumbai", "mumbai-bandra", "Bandra: a rooftop band reunion", "rooftops", "#0a0810", "#ffb000"),
        },
        fallback: "Original chug verse",
      },
      {
        id: "c5",
        n: 5,
        title: "Power Moves",
        lessons: [L("C5-01", "Switch between root strings"), L("C5-02", "The three-note power chord"), L("C5-03", "Accents"), L("C5-04", "Stops, then back in"), L("C5-05", "Slides between shapes")],
        song: dev("Iron Man", "Black Sabbath", 3),
        city: city("Birmingham", "birmingham", "Foundry sparks, heavy metal being born", "chimneys", "#0a0909", "#c8302a"),
        hindi: {
          song: dev("Dil Chahta Hai", "Dil Chahta Hai (Shankar–Ehsaan–Loy)", 3),
          city: city("Sydney", "sydney", "The harbour at night, friends abroad", "coast", "#050912", "#6aa8ff"),
        },
        fallback: "Original stop-start rocker",
      },
    ],
  },
  {
    id: "p3",
    n: 3,
    venue: "club",
    title: "Club",
    skill: "Open chords and strumming",
    chapters: [
      {
        id: "c6",
        n: 6,
        title: "Two Chords, Whole Song",
        lessons: [L("C6-01", "Em: arched fingers"), L("C6-02", "Let the open strings ring"), L("C6-03", "The second shape"), L("C6-04", "Down-strums on the beat"), L("C6-05", "Two chords, no stopping")],
        song: dev("A Horse with No Name", "America", 2),
        city: city("Joshua Tree", "joshua-tree", "An empty desert highway, heat haze", "mesas", "#120a06", "#e8a33d"),
        hindi: null,
        fallback: "Scarborough Fair (traditional)",
      },
      {
        id: "c7",
        n: 7,
        title: "E, A, D",
        lessons: [L("C7-01", "The E shape"), L("C7-02", "The A shape"), L("C7-03", "The D shape"), L("C7-04", "Down-up eighths, arm moving"), L("C7-05", "Three chords around the loop")],
        song: dev("Wild Thing", "The Troggs", 2),
        city: city("New York", "new-york", "A 60s garage party, sweaty and loud", "towers", "#0e0609", "#ff4f7b"),
        hindi: null,
        fallback: "Oh! Susanna (public domain)",
      },
      {
        id: "c8",
        n: 8,
        title: "G and C",
        lessons: [L("C8-01", "The G shape"), L("C8-02", "The C shape"), L("C8-03", "Anchor fingers"), L("C8-04", "Pivot fingers"), L("C8-05", "G, D, Am, C in time")],
        song: dev("Knockin' on Heaven's Door", "Bob Dylan", 3),
        city: city("Santa Fe", "santa-fe", "A frontier town at dusk, a goodbye", "mesas", "#120808", "#e07a3a"),
        hindi: {
          song: dev("Kabira", "Yeh Jawaani Hai Deewani (Pritam)", 3),
          city: city("Udaipur", "udaipur", "A lake palace wedding at dusk", "domes", "#120a08", "#f0b050"),
        },
        fallback: "Amazing Grace (public domain)",
      },
      {
        id: "c9",
        n: 9,
        title: "The Pattern",
        lessons: [L("C9-01", "One strum pattern"), L("C9-02", "Missed strums"), L("C9-03", "Change on beat 1"), L("C9-04", "Pattern plus changes"), L("C9-05", "Verse to chorus")],
        song: dev("Bad Moon Rising", "Creedence Clearwater Revival", 3),
        city: city("Bay Area", "bay-area", "A swamp-rock storm rolling in", "coast", "#080a08", "#b8a95a"),
        hindi: {
          song: dev("Pichle Saat Dinon Mein", "Rock On!! (Shankar–Ehsaan–Loy)", 3),
          city: city("Mumbai", "mumbai-marine-drive", "Marine Drive: a week of chaos, sea wind", "coast", "#060a0e", "#ffb000"),
        },
        fallback: "Original strummer",
      },
      {
        id: "c10",
        n: 10,
        title: "Changes",
        lessons: [L("C10-01", "One-minute change drills"), L("C10-02", "Mini-F"), L("C10-03", "Changes without looking"), L("C10-04", "Strum through a slow change"), L("C10-05", "A full song, no stops")],
        song: dev("Let It Be", "The Beatles", 4),
        city: city("Liverpool", "liverpool", "A warm hymn, the docks at sunrise", "coast", "#0d0a10", "#f0a868"),
        hindi: {
          song: dev("Tum Se Hi", "Jab We Met (Pritam)", 3),
          city: city("Shimla", "shimla", "A toy train in the hills, falling in love", "lake-mountains", "#0b0a10", "#e8c07a"),
        },
        fallback: "Original 4-chord song",
      },
    ],
  },
  {
    id: "p4",
    n: 4,
    venue: "stage",
    title: "Stage",
    skill: "Lead basics, full songs",
    chapters: [
      {
        id: "c11",
        n: 11,
        title: "Box 1",
        lessons: [L("C11-01", "Pentatonic box 1"), L("C11-02", "Alternate picking, single notes"), L("C11-03", "Two-hand muting"), L("C11-04", "The riff in the box"), L("C11-05", "Riff over the backing")],
        song: dev("Sunshine of Your Love", "Cream", 3),
        city: city("London, Soho", "london-soho", "1967: a psychedelic swirl of light", "rowhouses", "#0e0708", "#ff8a3d"),
        hindi: {
          song: dev("Bhaag D.K. Bose (first solo)", "Delhi Belly (Ram Sampath)", 3),
          city: city("Old Delhi", "delhi-old-delhi", "Lanes at night: a chaotic chase, dark comedy", "domes", "#0c0606", "#ff5a3a"),
        },
        fallback: "Original lead lick",
      },
      {
        id: "c12",
        n: 12,
        title: "Bend and Talk",
        lessons: [L("C12-01", "Hammer-on"), L("C12-02", "Pull-off"), L("C12-03", "Half-step bend"), L("C12-04", "Vibrato"), L("C12-05", "Call and response")],
        song: dev("Wish You Were Here (intro licks)", "Pink Floyd", 4),
        city: city("Cambridge", "cambridge", "The river at dusk, missing someone", "rowhouses", "#080a12", "#e9b872"),
        hindi: {
          song: dev("Bheegi Bheegi (intro lead)", "Gangster (Pritam)", 5),
          city: city("Seoul", "seoul", "Rain-soaked neon, noir", "rain-city", "#07060e", "#ff3d7f"),
        },
        fallback: "Original fill over a backing track",
      },
      {
        id: "c13",
        n: 13,
        title: "Full Stage",
        lessons: [L("C13-01", "Riff into chords, no gap"), L("C13-02", "Switch tone mid-song"), L("C13-03", "Stamina: play it twice"), L("C13-04", "Recover from a mistake"), L("C13-05", "Dress rehearsal")],
        song: dev("Smells Like Teen Spirit", "Nirvana", 5),
        city: city("Seattle", "seattle", "A packed club, the quiet-loud explosion", "rain-city", "#06100f", "#3fb8a6"),
        hindi: {
          song: dev("Saadda Haq", "Rockstar (A. R. Rahman)", 5),
          city: city("Delhi", "delhi-big-stage", "The big stage: homecoming, the crowd on its feet", "rooftops", "#0e0605", "#ff4a2a"),
        },
        fallback: "Original boss song",
      },
    ],
  },
  { id: "p5", n: 5, venue: "arena", title: "Arena", skill: "Barre chords, faster rhythm", chapters: [], later: true },
];

export const CHAPTERS: Chapter[] = PHASES.flatMap((p) => p.chapters);

export interface Progress {
  /** 1-based chapter number. */
  chapter: number;
  /** 0-based index of the lesson you're on; lessons.length means song day. */
  lesson: number;
}

/** Sample learner position, shared with Today and the lesson player (L1-01). */
export const SAMPLE_PROGRESS: Progress = { chapter: 1, lesson: 2 };

export function chapterState(c: Chapter, p: Progress): ChapterState {
  return c.n < p.chapter ? "done" : c.n === p.chapter ? "current" : "ahead";
}

export function lessonState(c: Chapter, i: number, p: Progress): LessonState {
  const s = chapterState(c, p);
  if (s === "done") return "done";
  if (s === "ahead") return "open";
  return i < p.lesson ? "done" : i === p.lesson ? "current" : "open";
}

/** A chapter's stop on a route. `shared` = the Hindi route borrows the Western stop. */
export function stopOf(c: Chapter, route: Route): Stop & { shared: boolean } {
  if (route === "hindi" && c.hindi) return { ...c.hindi, shared: false };
  return { song: c.song, city: c.city, shared: route === "hindi" };
}

export function phaseOf(c: Chapter): Phase {
  return PHASES.find((p) => p.chapters.includes(c))!;
}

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
  const chapter = CHAPTERS[SAMPLE_PROGRESS.chapter - 1];
  const index = SAMPLE_PROGRESS.lesson;
  return { phase: phaseOf(chapter), chapter, lesson: chapter.lessons[index], index };
})();
