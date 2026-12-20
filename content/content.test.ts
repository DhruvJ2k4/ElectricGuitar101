// Schema and cross-file checks for the W2 content types: skill library, lesson skill map, songs,
// side quests, test-outs, access (free content + paywall), plus badge references.
// Lessons and chapters keep their own checks in lessons/lessons.test.ts.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";

const root = __dirname;
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const dir = (d: string) =>
  existsSync(join(root, d))
    ? readdirSync(join(root, d))
        .filter((f) => f.endsWith(".json"))
        .sort()
        .map((f) => ({ file: f, data: read(`${d}/${f}`) }))
    : [];

const ajv = new Ajv2020({ allErrors: true, strict: false });
for (const f of readdirSync(join(root, "schema")))
  ajv.addSchema(read(`schema/${f}`));
const validator = (name: string) => {
  const v = ajv.getSchema(
    `https://electricguitar101.dev/schema/${name}.schema.json`,
  );
  if (!v) throw new Error(`no schema ${name}`);
  return v;
};
const expectValid = (name: string, data: unknown) => {
  const v = validator(name);
  v(data);
  expect(v.errors ?? []).toEqual([]);
};

type Skill = { id: string; tier: string; needs: string[] };
type Note = { beat: number; duration: number };
type Lesson = {
  id: string;
  chapter?: number;
  skills: string[];
  newSkill: string;
  reviewOf: { skill: string }[];
  sections: { exercise?: { id: string } }[];
};
type SongOption = Record<string, unknown> & {
  id: string;
  pieces: { order: number; lesson: string; label: string }[];
};
type Chapter = {
  number: number;
  phase: string;
  lessons: string[];
  songDay: string;
  songOptions: SongOption[];
};
type Song = {
  id: string;
  journey: { chapter?: number; readyAfterChapter: number };
  prereqs: { librarySkills: string[] };
  sections: { id: string; order: number; label: string; lesson?: string }[];
  arrangement?: {
    timeSignature: string;
    form: string[];
    parts: {
      id: string;
      section: string;
      bars: number;
      notes?: Note[];
      strokes?: Note[];
    }[];
  };
};

const library = read("library/skills.json") as { skills: Skill[] };
const skillById = new Map(library.skills.map((s) => [s.id, s]));
const lessonSkills = read("library/lesson-skills.json") as {
  map: Record<string, string[]>;
};
const lessons = dir("lessons").map((x) => x.data as Lesson);
const lessonById = new Map(lessons.map((l) => [l.id, l]));
const chapters = dir("chapters").map((x) => x.data as Chapter);
const chapterByNumber = new Map(chapters.map((c) => [c.number, c]));
const songs = dir("songs");
const songById = new Map(
  songs.map((s) => [s.data.id as string, s.data as Song]),
);
const quests = dir("side-quests");
const testOuts = dir("test-outs");
const access = read("access/access.json");

const expectSkillsExist = (ids: string[]) => {
  for (const id of ids) expect(skillById.has(id), id).toBe(true);
};
const exerciseIds = (lessonId: string) =>
  lessonById
    .get(lessonId)!
    .sections.flatMap((s) => (s.exercise ? [s.exercise.id] : []));

describe("skill library", () => {
  const tierRank = (t: string) => Number(t.slice(1));

  it("matches the schema", () => expectValid("skill-library", library));

  it("ids are unique", () => {
    expect(skillById.size).toBe(library.skills.length);
  });

  it("needs exist and are never a higher tier", () => {
    for (const s of library.skills) {
      for (const n of s.needs) {
        const need = skillById.get(n);
        expect(need, `${s.id} needs ${n}`).toBeDefined();
        expect(
          tierRank(need!.tier),
          `${s.id} (${s.tier}) needs ${n} (${need!.tier})`,
        ).toBeLessThanOrEqual(tierRank(s.tier));
      }
    }
  });

  it("has no prerequisite cycles", () => {
    const state = new Map<string, "visiting" | "done">();
    const visit = (id: string, path: string[]) => {
      if (state.get(id) === "done") return;
      expect(state.get(id), `cycle: ${[...path, id].join(" > ")}`).not.toBe(
        "visiting",
      );
      state.set(id, "visiting");
      for (const n of skillById.get(id)!.needs) visit(n, [...path, id]);
      state.set(id, "done");
    };
    for (const s of library.skills) visit(s.id, []);
  });
});

describe("lesson skill map", () => {
  it("matches the schema", () => expectValid("lesson-skills", lessonSkills));

  it("maps every skill slug used by a lesson", () => {
    const used = new Set(
      lessons.flatMap((l) => [
        ...l.skills,
        l.newSkill,
        ...l.reviewOf.map((r) => r.skill),
      ]),
    );
    for (const slug of used) expect(lessonSkills.map[slug], slug).toBeDefined();
  });

  it("points at existing library skills", () => {
    expectSkillsExist(Object.values(lessonSkills.map).flat());
  });
});

describe.each(songs.map((s) => [s.file, s.data] as const))(
  "song %s",
  (file, song: Song) => {
    it("matches the schema", () => expectValid("song", song));

    it("file name is the id", () => expect(file).toBe(`${song.id}.json`));

    it("prerequisites exist in the library", () =>
      expectSkillsExist(song.prereqs.librarySkills));

    it("sections are in order and their lessons exist", () => {
      expect(song.sections.map((s) => s.order)).toEqual(
        song.sections.map((_, i) => i + 1),
      );
      for (const s of song.sections)
        if (s.lesson) expect(lessonById.has(s.lesson), s.lesson).toBe(true);
    });

    it("matches its chapter song option, if it is one", () => {
      if (!song.journey.chapter) return;
      const chapter = chapterByNumber.get(song.journey.chapter);
      expect(chapter, `chapter ${song.journey.chapter}`).toBeDefined();
      const option = chapter!.songOptions.find((o) => o.id === song.id);
      expect(option, `${song.id} in chapter ${chapter!.number}`).toBeDefined();
      for (const k of [
        "title",
        "artist",
        "licence",
        "route",
        "gain",
        "fit",
        "city",
        "vibe",
        "verifyNote",
      ])
        expect((song as Record<string, unknown>)[k], k).toEqual(option![k]);
      expect(
        song.sections.map((s) => ({
          order: s.order,
          lesson: s.lesson,
          label: s.label,
        })),
      ).toEqual(
        option!.pieces.map((p) => ({
          order: p.order,
          lesson: p.lesson,
          label: p.label,
        })),
      );
      expect(song.journey.readyAfterChapter).toBeLessThan(chapter!.number);
    });

    it("arrangement parts fit their bars and the form uses real parts", () => {
      const a = song.arrangement;
      if (!a) return;
      const beatsPerBar = Number(a.timeSignature.split("/")[0]);
      const partIds = new Set(a.parts.map((p) => p.id));
      const sectionIds = new Set(song.sections.map((s) => s.id));
      for (const p of a.parts) {
        expect(sectionIds.has(p.section), `${p.id} section ${p.section}`).toBe(
          true,
        );
        const events = [...(p.notes ?? []), ...(p.strokes ?? [])];
        const end = Math.max(...events.map((n) => n.beat + n.duration));
        expect(end, p.id).toBeLessThanOrEqual(p.bars * beatsPerBar);
      }
      for (const id of a.form) expect(partIds.has(id), `form ${id}`).toBe(true);
    });
  },
);

describe("chapter song options", () => {
  it("each have a song file", () => {
    for (const c of chapters)
      for (const o of c.songOptions)
        expect(songById.has(o.id), o.id).toBe(true);
  });
});

describe.each(quests.map((q) => [q.file, q.data] as const))(
  "side quest %s",
  (file, quest) => {
    it("matches the schema", () => expectValid("side-quest", quest));
    it("file name is the id", () => expect(file).toBe(`${quest.id}.json`));
    it("playing time fits inside the quest", () =>
      expect(quest.playingMinutes).toBeLessThanOrEqual(quest.minutes));
    it("skills exist in the library", () =>
      expectSkillsExist(quest.librarySkills ?? []));
  },
);

describe.each(testOuts.map((t) => [t.file, t.data] as const))(
  "test-out %s",
  (file, t) => {
    it("matches the schema", () => expectValid("test-out", t));
    it("file name is the id", () => expect(file).toBe(`${t.id}.json`));

    it("samples the chapter before the one it opens", () => {
      // First chapter of each phase (docs/curriculum/map.md), so phase test-outs work before
      // that phase's chapter files exist.
      const phaseStart: Record<string, number> = {
        bedroom: 1,
        garage: 3,
        club: 6,
        stage: 11,
      };
      const opened: number = t.opens.chapter ?? phaseStart[t.opens.phase];
      expect(opened, "opened chapter").toBeDefined();
      const prev = opened - 1;
      for (const item of t.items) {
        if (item.type === "song") {
          expect(item.chapter).toBe(prev);
          expect(
            chapterByNumber.has(item.chapter),
            `chapter ${item.chapter}`,
          ).toBe(true);
        } else {
          const lesson = lessonById.get(item.lesson);
          expect(lesson, item.lesson).toBeDefined();
          expect(lesson!.chapter).toBe(prev);
          expect(exerciseIds(item.lesson)).toContain(item.exerciseRef);
          expectSkillsExist(item.librarySkills);
        }
      }
      expect(t.onMiss.offersChapter).toBeLessThan(opened);
    });
  },
);

describe("access", () => {
  const free: number[] = access.free.chapters;
  const freeLessons = new Set(
    free.flatMap((n) => chapterByNumber.get(n)?.lessons ?? []),
  );

  it("matches the schema", () => expectValid("access", access));

  it("free chapters exist and start at chapter 1 with no gaps", () => {
    expect(free).toEqual(free.map((_, i) => i + 1));
    for (const n of free)
      expect(chapterByNumber.has(n), `chapter ${n}`).toBe(true);
  });

  it("free Library songs exist and stay within the count", () => {
    expect(access.free.librarySongs.length).toBeLessThanOrEqual(
      access.free.librarySongCount,
    );
    for (const id of access.free.librarySongs)
      expect(songById.has(id), id).toBe(true);
  });

  it("paywall moments point at free lessons; the hard paywall is the last free song day", () => {
    for (const m of access.paywallMoments)
      if (m.after.lesson)
        expect(freeLessons.has(m.after.lesson), m.after.lesson).toBe(true);
    const hard = access.paywallMoments.find(
      (m: { id: string }) => m.id === "hard-paywall",
    );
    expect(hard).toBeDefined();
    expect(hard.after.lesson).toBe(
      chapterByNumber.get(Math.max(...free))!.songDay,
    );
  });

  it("plans only ever add: Basic has what Free has, Premium has what Basic has", () => {
    const order: Record<string, string[]> = {
      journey: ["free-chapters", "all"],
      librarySongs: ["free-songs", "all"],
      feedback: ["core", "coach"],
      takes: ["none", "best-take", "take-history"],
      rig: ["setup-guide", "tone-presets", "tone-match"],
      sideQuests: ["daily", "daily-shuffle", "daily-shuffle-tier-push"],
      stats: ["this-week", "week-and-streaks", "full-history"],
      themes: ["default", "genres-played", "all"],
    };
    const [f, b, p] = ["free", "basic", "premium"].map((k) => access.plans[k]);
    for (const [k, levels] of Object.entries(order)) {
      expect(levels.indexOf(f[k]), k).toBeLessThanOrEqual(levels.indexOf(b[k]));
      expect(levels.indexOf(b[k]), k).toBeLessThanOrEqual(levels.indexOf(p[k]));
    }
    for (const t of f.songTiers) expect(b.songTiers).toContain(t);
    for (const t of b.songTiers) expect(p.songTiers).toContain(t);
  });
});

describe("badge references", () => {
  const badges = read("badges/badges.json").badges as {
    id: string;
    earn: { type: string; params: Record<string, unknown> };
  }[];
  const questKeys = new Set([
    "any",
    ...quests.map((q) => q.data.id),
    ...quests.map((q) => q.data.type),
  ]);

  it("lesson badges name a real lesson (or the first full lesson)", () => {
    for (const b of badges.filter((x) => x.earn.type === "lessonComplete")) {
      const l = b.earn.params.lesson as string;
      expect(l === "first-full" || lessonById.has(l), `${b.id}: ${l}`).toBe(
        true,
      );
    }
  });

  it("quest badges name a side quest id or type", () => {
    for (const b of badges.filter((x) => x.earn.type === "questComplete"))
      expect(
        questKeys.has(b.earn.params.quest as string),
        `${b.id}: ${b.earn.params.quest}`,
      ).toBe(true);
  });
});

describe("schemas reject what they should", () => {
  const song = songs[0].data;
  const reject = (name: string, data: unknown) =>
    expect(validator(name)(data)).toBe(false);
  const accept = (name: string, data: unknown) => expectValid(name, data);

  it("song: arrangement required once drafted; ear check needs who and when", () => {
    const bare = { ...song };
    delete bare.arrangement;
    reject("song", { ...bare, arrangementStatus: "draft" });
    const arrangement = {
      bpm: 120,
      timeSignature: "4/4",
      tuning: "standard",
      tiers: { slow: 0.6, steady: 0.8, stage: 1 },
      parts: [
        {
          id: "riff",
          section: song.sections[0].id,
          label: "Riff",
          bars: 1,
          notes: [{ string: 6, fret: 0, beat: 0, duration: 1 }],
        },
      ],
      form: ["riff"],
    };
    accept("song", { ...song, arrangementStatus: "draft", arrangement });
    reject("song", { ...song, arrangementStatus: "ear-checked", arrangement });
    accept("song", {
      ...song,
      arrangementStatus: "ear-checked",
      arrangement: {
        ...arrangement,
        earCheckedBy: "Dhruv",
        earCheckedOn: "2026-12-21",
      },
    });
  });

  it("song: unlicensed songs need a verify note", () => {
    const rest = { ...song };
    delete rest.verifyNote;
    reject("song", rest);
  });

  it("access: the hard paywall can't be closable", () => {
    const moments = access.paywallMoments.map((m: { id: string }) =>
      m.id === "hard-paywall" ? { ...m, closable: true } : m,
    );
    reject("access", { ...access, paywallMoments: moments });
  });

  it("test-out: never awards XP; chapter test-outs need a song and two skill checks", () => {
    const t = testOuts[0].data;
    reject("test-out", { ...t, awardsXp: true });
    reject("test-out", { ...t, items: t.items.slice(0, 2) });
  });

  it("side quest: never moves the map", () => {
    reject("side-quest", { ...quests[0].data, advancesMap: true });
  });
});
