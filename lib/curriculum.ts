/**
 * The MVP's view of the curriculum: Chapters 1-2 (Bedroom), their lessons in
 * play order, the chapter songs and the free Library songs. Everything comes
 * from content/; nothing here is lesson text.
 */
import ch01 from "@/content/chapters/ch01-first-sound.json";
import ch02 from "@/content/chapters/ch02-riffs-in-time.json";
import L0_01 from "@/content/lessons/L0-01-setup.json";
import L1_01 from "@/content/lessons/L1-01-first-frets-low-e.json";
import L1_02 from "@/content/lessons/L1-02-alternate-picking.json";
import L1_03 from "@/content/lessons/L1-03-string-crossing-first-riff.json";
import L1_05 from "@/content/lessons/L1-05-slide-up-the-string.json";
import L1_06 from "@/content/lessons/L1-06-ch1-song-day.json";
import L1_07 from "@/content/lessons/L1-07-ch2-song-day.json";
import sAnother from "@/content/songs/another-one-bites-the-dust-low-e.json";
import sComeAs from "@/content/songs/come-as-you-are.json";
import sDhoom from "@/content/songs/dhoom-machale-hook.json";
import sIron from "@/content/songs/iron-man-one-string.json";
import sPehla from "@/content/songs/pehla-nasha-melody.json";
import sGunn from "@/content/songs/peter-gunn-theme.json";
import sSaadda from "@/content/songs/saadda-haq-intro-one-string.json";
import sSeven from "@/content/songs/seven-nation-army-low-e.json";
import sSmoke from "@/content/songs/smoke-on-the-water-one-string.json";
import access from "@/content/access/access.json";
import type { Lesson } from "@/app/design/_data/lesson";
import type { BandLayer, RunSection } from "@/app/design/_data/song-run";

export type Route = "western" | "hindi";

export interface SongOption {
  id: string;
  title: string;
  artist?: string;
  route: string;
  city?: string;
  vibe?: string;
}
export interface ChapterData {
  id: string;
  number: number;
  title: string;
  lessons: string[];
  songDay: string;
  songOptions: SongOption[];
}

export const CHAPTERS = [ch01, ch02] as unknown as ChapterData[];

const LESSONS: Record<string, Lesson> = Object.fromEntries(
  [L0_01, L1_01, L1_02, L1_03, L1_05, L1_06, L1_07].map((l) => [l.id, l as unknown as Lesson]),
);

interface RawRun {
  section: string;
  part?: string | null;
  repeats: number;
  layers: string[];
  cue?: string;
}
interface SongFile {
  id: string;
  title: string;
  artist?: string;
  route?: string;
  genres?: string[];
  arrangement?: { bpm?: number; run?: RawRun[] };
}
export const SONGS: Record<string, SongFile> = Object.fromEntries(
  [sAnother, sComeAs, sDhoom, sIron, sPehla, sGunn, sSaadda, sSeven, sSmoke].map((s) => [s.id, s as unknown as SongFile]),
);

export interface PlanItem {
  id: string;
  title: string;
  minutes: number;
  day: number;
  chapter: ChapterData;
  /** 0-based position in its chapter. */
  index: number;
  songDay: boolean;
}

/** Every free lesson, in the order a learner plays them. */
export const PLAN: PlanItem[] = CHAPTERS.flatMap((chapter) =>
  chapter.lessons.map((id, index) => {
    const l = LESSONS[id];
    return { id, title: l.title, minutes: Math.round(l.durationMinutes), day: l.day, chapter, index, songDay: id === chapter.songDay };
  }),
);

export function getLesson(id: string): Lesson | undefined {
  return LESSONS[id];
}

export function planItem(id: string): PlanItem | undefined {
  return PLAN.find((p) => p.id === id);
}

/** The chapter song for a route (first option on that route, else the first). */
export function chapterSong(chapter: ChapterData, route: Route, picked?: string): SongOption {
  return chapter.songOptions.find((o) => o.id === picked) ?? chapter.songOptions.find((o) => o.route === route) ?? chapter.songOptions[0];
}

const BAND: BandLayer[] = ["drums", "bass", "guitar2", "extra"];

/** Song-mode run from a song file's arrangement, in the player's shape. */
export function runFor(songId: string): RunSection[] | undefined {
  const raw = SONGS[songId]?.arrangement?.run;
  if (!raw?.length) return undefined;
  const run = raw
    .filter((r) => r.section !== "count-in")
    .map((r) => {
      const layers = r.layers.filter((x): x is BandLayer => (BAND as string[]).includes(x));
      const stop = r.part == null;
      return {
        section: r.section.charAt(0).toUpperCase() + r.section.slice(1),
        repeats: Math.max(1, r.repeats),
        layers,
        cue: r.cue,
        ...(stop ? { stop: true } : {}),
      } satisfies RunSection;
    });
  return run.length ? run : undefined;
}

export const FREE_LIBRARY_SONGS: string[] = access.free.librarySongs;
export const FREE_CHAPTERS: number[] = access.free.chapters;

/** The first riff from Lesson 1, reused by the no-guitar taster. */
export function tasterExercise() {
  const l = LESSONS["L0-01-setup"];
  const ex = l.sections.find((s) => s.exercise?.id === "first-riff-low-e")?.exercise;
  if (!ex) throw new Error("first-riff-low-e missing from L0-01");
  return ex;
}

interface RawPart {
  id: string;
  label: string;
  bars: number;
  notes: { string: number; fret: number; beat: number; duration: number }[];
}

/**
 * A playable mini-lesson for a Library song, built from its arrangement:
 * tune up, learn each part at Slow, play it with the band at Steady, check at Slow.
 * Wording is a placeholder until W3 writes song lessons.
 */
export function songLesson(songId: string): Lesson | undefined {
  const s = SONGS[songId] as SongFile & { arrangement?: { bpm?: number; tiers?: { slow: number; steady: number }; parts?: RawPart[] } };
  const parts = s?.arrangement?.parts?.filter((p) => p.notes?.length);
  if (!s || !parts?.length) return undefined;
  const bpm = s.arrangement?.bpm ?? 90;
  const slow = Math.round(bpm * (s.arrangement?.tiers?.slow ?? 0.6));
  const steady = Math.round(bpm * (s.arrangement?.tiers?.steady ?? 0.8));
  const ex = (p: RawPart) => ({
    id: `${songId}-${p.id}`,
    name: p.label,
    timeSignature: "4/4",
    bars: p.bars,
    loop: true,
    countInBars: 1,
    notes: p.notes.map((n) => ({ ...n, pick: "down" as const, finger: n.fret === 0 ? 0 : Math.min(4, Math.max(1, n.fret - (Math.min(...p.notes.filter((m) => m.fret > 0).map((m) => m.fret)) - 1))) })),
  });
  const first = ex(parts[0]);
  return {
    id: `song-${songId}`,
    level: 1,
    day: 1,
    title: s.title,
    summary: `${s.title}, part by part, then with the band.`,
    durationMinutes: 4 + parts.length * 4 + 4 + 2,
    playingMinutes: parts.length * 4 + 4 + 2,
    sections: [
      { type: "warmup", title: "Tune up", minutes: 2, playing: true, steps: ["Tune all six strings.", "Gain low, bridge pickup."] },
      ...parts.map((p) => ({
        type: "new-skill" as const,
        title: p.label,
        minutes: 4,
        playing: true,
        tempoBpm: slow,
        steps: ["Watch the tab once through.", "Play along at Slow tempo. Downstrokes.", "Keep going through any buzz."],
        exercise: ex(p),
      })),
      {
        type: "apply",
        title: "With the band",
        minutes: 4,
        playing: true,
        tempoBpm: steady,
        steps: ["The band comes in. Stay with the drums.", "If you lose it, come back in on the next bar."],
        exercise: first,
      },
      { type: "check", title: "Play it through", minutes: 2, playing: true, tempoBpm: slow, steps: ["Four times through at Slow."] },
    ],
    rigNotes: [],
    whatsNormal: {
      today: "Losing your place the first few times is normal. Come back in on beat one.",
      struggle: "Keeping up with the band.",
      typicalDuration: "A few sessions.",
      whatToDo: "Drop to Slow and loop the hard bar.",
    },
    check: {
      exerciseRef: first.id,
      onPass: "That's the song. Try it at Steady next time.",
      onMiss: "Close. Play it again at Slow.",
      selfCheckAlternative: { questions: ["Did you get through without stopping?"], passRule: "yes" },
    },
    noTimeVariant: { minutes: 5, tempoBpm: slow, steps: ["Play the main part five times."] },
  } as Lesson;
}
