import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Note = {
  string: number;
  fret: number;
  beat: number;
  duration: number;
  technique?: string;
};
type Part = { id: string; section: string; bars: number; notes: Note[] };
type Song = {
  id: string;
  journey: { chapter?: number; readyAfterChapter: number };
  sections: { id: string; order: number; lesson?: string }[];
  arrangement?: {
    bpm: number;
    timeSignature: string;
    tiers: { slow: number };
    parts: Part[];
    form: string[];
    run?: { part: string | null; repeats: number; bars?: number }[];
  };
};
type Chapter = { number: number; songOptions: { id: string }[] };

const root = join(__dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const files = readdirSync(join(root, "songs")).filter((f) =>
  f.endsWith(".json"),
);
const songs = (files.map((f) => read(`songs/${f}`)) as Song[]).filter(
  (s) => s.arrangement,
);
const access = read("access/access.json") as {
  free: { librarySongs: string[] };
};
const chapters: Chapter[] = readdirSync(join(root, "chapters"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => read(`chapters/${f}`));

/**
 * What the learner's hands can do by the end of each Bedroom lesson
 * (docs/plans/2026-12-19-chapter-1-lessons.md). A part taught in a lesson must
 * stay inside that lesson's budget. Library riffs use the budget of the
 * chapter they are "ready after".
 */
type Budget = {
  strings: number[];
  frets: number[] | { max: number };
  slides: boolean;
  /** Frets above 5 only when reached by a slide (Ch 1 one-finger reach). */
  highFretsBySlide: boolean;
};
const CH1_END: Budget = {
  strings: [6],
  frets: { max: 8 },
  slides: true,
  highFretsBySlide: true,
};
const budgets: Record<string, Budget> = {
  "L0-01-setup": {
    strings: [6],
    frets: [0, 3, 5],
    slides: false,
    highFretsBySlide: true,
  },
  "L1-01-first-frets-low-e": {
    strings: [6],
    frets: { max: 5 },
    slides: false,
    highFretsBySlide: true,
  },
  "L1-05-slide-up-the-string": CH1_END,
  "L1-06-ch1-song-day": CH1_END,
  "L1-02-alternate-picking": CH1_END,
  "L1-03-string-crossing-first-riff": { ...CH1_END, strings: [5, 6] },
  "L1-07-ch2-song-day": { ...CH1_END, strings: [5, 6] },
};
const libraryBudget: Record<number, Budget> = {
  1: { ...CH1_END, highFretsBySlide: false },
};

function budgetErrors(part: Part, b: Budget): string[] {
  const errs: string[] = [];
  part.notes.forEach((n, i) => {
    const at = `${part.id}[${i}] ${n.string}/${n.fret}`;
    if (!b.strings.includes(n.string))
      errs.push(`${at}: string not taught yet`);
    const fretOk = Array.isArray(b.frets)
      ? b.frets.includes(n.fret)
      : n.fret <= b.frets.max;
    if (!fretOk) errs.push(`${at}: fret not taught yet`);
    const slide = n.technique === "slide-up" || n.technique === "slide-down";
    if (slide && !b.slides) errs.push(`${at}: slide not taught yet`);
    if (b.highFretsBySlide && n.fret > 5 && !slide) {
      const prev = part.notes[i - 1];
      const heldAfterSlide =
        prev && prev.fret === n.fret && prev.technique === "slide-up";
      if (!heldAfterSlide)
        errs.push(`${at}: fret above 5 must be reached by a slide`);
    }
  });
  return errs;
}

/**
 * W4 arrangement checks on top of content/content.test.ts (schema, bars, form ids):
 * every part stays inside the skills its lesson has taught, the run matches the form,
 * and a song-day run is short enough for a first finish.
 */
describe.each(songs.map((s) => [s.id, s] as const))(
  "arrangement %s",
  (_id, song) => {
    const a = song.arrangement!;
    const beatsPerBar = Number(a.timeSignature.split("/")[0]);
    const partIds = a.parts.map((p) => p.id);

    it("notes are in order, without overlaps or gaps under an eighth", () => {
      for (const p of a.parts)
        for (let i = 1; i < p.notes.length; i++) {
          const [prev, n] = [p.notes[i - 1], p.notes[i]];
          expect(
            n.beat - prev.beat,
            `${p.id}[${i}] onset gap`,
          ).toBeGreaterThanOrEqual(0.5);
          expect(
            prev.beat + prev.duration,
            `${p.id}[${i}] overlap`,
          ).toBeLessThanOrEqual(n.beat);
        }
    });

    it("run uses real parts, gives band-only bars, and matches the form", () => {
      expect(a.run, "run").toBeDefined();
      for (const r of a.run!) {
        if (r.part === null) expect(r.bars).toBeGreaterThan(0);
        else expect(partIds).toContain(r.part);
      }
      expect(a.form).toEqual(
        a.run!.flatMap((r) => (r.part ? Array(r.repeats).fill(r.part) : [])),
      );
    });

    it("song-day run lasts 40 s to 2 min at the Slow tier", () => {
      const bars = a.run!.reduce(
        (sum, r) =>
          sum +
          (r.part === null
            ? r.bars!
            : a.parts.find((p) => p.id === r.part)!.bars) *
            r.repeats,
        0,
      );
      const seconds = (bars * beatsPerBar * 60) / (a.bpm * a.tiers.slow);
      expect(seconds).toBeGreaterThanOrEqual(40);
      expect(seconds).toBeLessThanOrEqual(120);
    });

    if (song.journey.chapter) {
      it("each piece has one part, inside that lesson's skills", () => {
        for (const sec of song.sections) {
          const parts = a.parts.filter((p) => p.section === sec.id);
          expect(parts, sec.id).toHaveLength(1);
          const b = budgets[sec.lesson!];
          expect(b, `budget for ${sec.lesson}`).toBeDefined();
          expect(budgetErrors(parts[0], b)).toEqual([]);
        }
      });
    } else {
      it("every part fits the chapter it is ready after", () => {
        const b = libraryBudget[song.journey.readyAfterChapter];
        expect(
          b,
          `library budget after chapter ${song.journey.readyAfterChapter}`,
        ).toBeDefined();
        for (const p of a.parts) expect(budgetErrors(p, b)).toEqual([]);
      });
    }
  },
);

describe("Bedroom coverage", () => {
  it("every Ch 1-2 song option has a drafted arrangement", () => {
    const drafted = new Set(songs.map((s) => s.id));
    const missing = chapters
      .filter((c) => c.number <= 2)
      .flatMap((c) => c.songOptions.map((o) => o.id))
      .filter((id) => !drafted.has(id));
    expect(missing).toEqual([]);
  });

  it("the free Library songs are arranged", () => {
    expect(access.free.librarySongs).toHaveLength(3);
    for (const id of access.free.librarySongs)
      expect(drafted(id), id).toBe(true);
  });
});

function drafted(id: string) {
  return songs.some((s) => s.id === id);
}
