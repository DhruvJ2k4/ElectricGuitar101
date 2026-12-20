import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";

type Section = {
  type: string;
  minutes: number;
  playing: boolean;
  exercise?: {
    id: string;
    bars: number;
    timeSignature: string;
    notes?: { beat: number; duration: number }[];
  };
  songPiece?: { order: number; label: string };
};
type Lesson = {
  id: string;
  day: number;
  chapter?: number;
  kind?: string;
  durationMinutes: number;
  playingMinutes: number;
  newSkill: string;
  skills: string[];
  reviewOf: { skill: string; fromLesson: string; daysSince: number }[];
  sections: Section[];
  check: { exerciseRef?: string };
  songs?: { licence: string }[];
};
type Chapter = {
  number: number;
  lessons: string[];
  songDay: string;
  songPickAt: string;
  fallback: { exerciseRef: string; lesson: string };
  songOptions: { id: string; pieces: { order: number; lesson: string }[] }[];
};

const root = join(__dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validateLesson = ajv.compile(read("schema/lesson.schema.json"));
const validateChapter = ajv.compile(read("schema/chapter.schema.json"));

const lessonFiles = readdirSync(join(root, "lessons")).filter((f) =>
  f.endsWith(".json"),
);
const lessons: Lesson[] = lessonFiles.map((f) => read(`lessons/${f}`));
const byId = new Map(lessons.map((l) => [l.id, l]));
const chapters: Chapter[] = readdirSync(join(root, "chapters"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => read(`chapters/${f}`));

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe.each(lessons.map((l, i) => [lessonFiles[i], l] as const))(
  "lesson %s",
  (file, lesson) => {
    it("matches the schema", () => {
      validateLesson(lesson);
      expect(validateLesson.errors ?? []).toEqual([]);
    });

    it("file name is the id", () => {
      expect(file).toBe(`${lesson.id}.json`);
    });

    it("section minutes add up and playing is at least 70%", () => {
      expect(sum(lesson.sections.map((s) => s.minutes))).toBe(
        lesson.durationMinutes,
      );
      expect(
        sum(lesson.sections.filter((s) => s.playing).map((s) => s.minutes)),
      ).toBe(lesson.playingMinutes);
      expect(
        lesson.playingMinutes / lesson.durationMinutes,
      ).toBeGreaterThanOrEqual(0.7);
    });

    it("new skill is listed in skills", () => {
      expect(lesson.skills).toContain(lesson.newSkill);
    });

    it("reviews point at earlier lessons with the right gap", () => {
      for (const r of lesson.reviewOf) {
        const from = byId.get(r.fromLesson);
        expect(from, r.fromLesson).toBeDefined();
        expect(r.daysSince).toBe(lesson.day - from!.day);
      }
    });

    it("exercise notes fit inside their bars", () => {
      for (const s of lesson.sections) {
        const ex = s.exercise;
        if (!ex?.notes) continue;
        const beatsPerBar = Number(ex.timeSignature.split("/")[0]);
        const end = Math.max(...ex.notes.map((n) => n.beat + n.duration));
        expect(end, ex.id).toBeLessThanOrEqual(ex.bars * beatsPerBar);
      }
    });

    it("check points at an exercise in the lesson, if it names one", () => {
      if (!lesson.check.exerciseRef) return;
      const ids = lesson.sections.flatMap((s) =>
        s.exercise ? [s.exercise.id] : [],
      );
      expect(ids).toContain(lesson.check.exerciseRef);
    });
  },
);

describe("lesson days", () => {
  it("are unique", () => {
    const days = lessons.map((l) => l.day);
    expect(new Set(days).size).toBe(days.length);
  });
});

describe.each(chapters.map((c) => [c.number, c] as const))(
  "chapter %i",
  (_n, chapter) => {
    it("matches the schema", () => {
      validateChapter(chapter);
      expect(validateChapter.errors ?? []).toEqual([]);
    });

    it("lists existing lessons of this chapter in day order, song day last", () => {
      const ls = chapter.lessons.map((id) => byId.get(id));
      ls.forEach((l, i) => expect(l, chapter.lessons[i]).toBeDefined());
      expect(ls.map((l) => l!.chapter)).toEqual(ls.map(() => chapter.number));
      const days = ls.map((l) => l!.day);
      expect(days).toEqual([...days].sort((a, b) => a - b));
      expect(chapter.lessons.at(-1)).toBe(chapter.songDay);
      expect(byId.get(chapter.songDay)!.kind).toBe("song-day");
      expect(chapter.lessons).toContain(chapter.songPickAt);
    });

    it("every song option has one piece per lesson songPiece, in the same lessons", () => {
      const expected = chapter.lessons.flatMap((id) =>
        byId
          .get(id)!
          .sections.filter((s) => s.songPiece)
          .map((s) => ({ order: s.songPiece!.order, lesson: id })),
      );
      expect(expected.length).toBeGreaterThan(0);
      for (const o of chapter.songOptions) {
        expect(
          o.pieces.map((p) => ({ order: p.order, lesson: p.lesson })),
          o.id,
        ).toEqual(expected);
      }
    });

    it("fallback exercise exists in its lesson", () => {
      const l = byId.get(chapter.fallback.lesson)!;
      expect(l.sections.map((s) => s.exercise?.id)).toContain(
        chapter.fallback.exerciseRef,
      );
    });
  },
);
