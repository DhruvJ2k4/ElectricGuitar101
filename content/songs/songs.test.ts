import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";

type Note = {
  string: number;
  fret: number;
  beat: number;
  duration: number;
  technique?: string;
};
type Part = { id: string; bars: number; notes: Note[] };
type Arrangement = {
  id: string;
  use: {
    kind: "chapter" | "library";
    chapter?: number;
    readyAfterChapter?: number;
  };
  arranged: {
    stageBpm: number;
    timeSignature: string;
    tiers: { slow: number };
  };
  parts: Part[];
  pieces?: { order: number; lesson: string; part: string }[];
  form: { part: string | null; repeats: number; bars?: number }[];
};
type Chapter = {
  number: number;
  songOptions: { id: string; pieces: { order: number; lesson: string }[] }[];
};

const root = join(__dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: false });
ajv.addSchema(read("schema/lesson.schema.json"));
const validate = ajv.compile(read("schema/arrangement.schema.json"));

const files = readdirSync(join(root, "songs")).filter((f) =>
  f.endsWith(".json"),
);
const songs: Arrangement[] = files.map((f) => read(`songs/${f}`));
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

describe.each(songs.map((s, i) => [files[i], s] as const))(
  "song %s",
  (file, song) => {
    const beatsPerBar = Number(song.arranged.timeSignature.split("/")[0]);
    const partIds = song.parts.map((p) => p.id);

    it("matches the schema", () => {
      validate(song);
      expect(validate.errors ?? []).toEqual([]);
    });

    it("file name is the id", () => {
      expect(file).toBe(`${song.id}.json`);
    });

    it("notes fit their bars, in order, without overlaps or gaps under an eighth", () => {
      for (const p of song.parts) {
        for (let i = 0; i < p.notes.length; i++) {
          const n = p.notes[i];
          expect(n.beat + n.duration, `${p.id}[${i}]`).toBeLessThanOrEqual(
            p.bars * beatsPerBar,
          );
          if (i > 0) {
            const prev = p.notes[i - 1];
            expect(
              n.beat - prev.beat,
              `${p.id}[${i}] onset gap`,
            ).toBeGreaterThanOrEqual(0.5);
            expect(
              prev.beat + prev.duration,
              `${p.id}[${i}] overlap`,
            ).toBeLessThanOrEqual(n.beat);
          }
        }
      }
    });

    it("form and pieces point at existing parts", () => {
      for (const f of song.form)
        if (f.part !== null) expect(partIds).toContain(f.part);
      for (const p of song.pieces ?? []) expect(partIds).toContain(p.part);
      expect(new Set(partIds).size).toBe(partIds.length);
    });

    it("band-only sections give a bar count", () => {
      for (const f of song.form)
        if (f.part === null) expect(f.bars).toBeGreaterThan(0);
    });

    it("song-day run lasts 40 s to 2 min at the Slow tier", () => {
      const bars = song.form.reduce((sum, f) => {
        const len =
          f.part === null
            ? f.bars!
            : song.parts.find((p) => p.id === f.part)!.bars;
        return sum + len * f.repeats;
      }, 0);
      const bpm = song.arranged.stageBpm * song.arranged.tiers.slow;
      const seconds = (bars * beatsPerBar * 60) / bpm;
      expect(seconds).toBeGreaterThanOrEqual(40);
      expect(seconds).toBeLessThanOrEqual(120);
    });

    if (song.use.kind === "chapter") {
      it("pieces match the chapter file and stay inside each lesson's skills", () => {
        const ch = chapters.find((c) => c.number === song.use.chapter);
        expect(ch, `chapter ${song.use.chapter}`).toBeDefined();
        const option = ch!.songOptions.find((o) => o.id === song.id);
        expect(option, "songOption with this id").toBeDefined();
        expect(
          song.pieces!.map((p) => ({ order: p.order, lesson: p.lesson })),
        ).toEqual(
          option!.pieces.map((p) => ({ order: p.order, lesson: p.lesson })),
        );
        for (const piece of song.pieces!) {
          const b = budgets[piece.lesson];
          expect(b, `budget for ${piece.lesson}`).toBeDefined();
          const part = song.parts.find((p) => p.id === piece.part)!;
          expect(budgetErrors(part, b)).toEqual([]);
        }
      });

      it("every part is taught by some piece", () => {
        const taught = new Set(song.pieces!.map((p) => p.part));
        expect(partIds.filter((id) => !taught.has(id))).toEqual([]);
      });
    } else {
      it("every part fits the chapter it is ready after", () => {
        const b = libraryBudget[song.use.readyAfterChapter!];
        expect(
          b,
          `library budget after chapter ${song.use.readyAfterChapter}`,
        ).toBeDefined();
        for (const p of song.parts) expect(budgetErrors(p, b)).toEqual([]);
      });
    }
  },
);

describe("chapter coverage", () => {
  it("every Bedroom song option has an arrangement", () => {
    const ids = new Set(songs.map((s) => s.id));
    const missing = chapters
      .filter((c) => c.number <= 2)
      .flatMap((c) => c.songOptions.map((o) => o.id))
      .filter((id) => !ids.has(id));
    expect(missing).toEqual([]);
  });

  it("three free Library riffs exist", () => {
    expect(
      songs.filter(
        (s) => s.use.kind === "library" && (s.use as { free?: boolean }).free,
      ),
    ).toHaveLength(3);
  });
});
