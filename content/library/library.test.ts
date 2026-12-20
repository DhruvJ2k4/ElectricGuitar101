// Journey checks for the skill library (W16 v1.1): lessons teach prerequisites first, the ★
// (inJourney) matches what the journey covers, and every lesson's new skill has a teacher's note
// for the whisper card. Library integrity itself (ids, needs, tiers, loops) is in content.test.ts.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";

type Skill = { id: string; tier: string; needs: string[]; inJourney: boolean; notes?: string[] };
type Lesson = { id: string; day: number; newSkill: string; skills: string[] };
type Journey = { chapters: Record<string, string[]>; appFeatures: Record<string, string> };

const root = join(__dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const library = read("library/skills.json") as { skills: Skill[] };
const byId = new Map(library.skills.map((s) => [s.id, s]));
const map = (read("library/lesson-skills.json") as { map: Record<string, string[]> }).map;
const journey = read("library/journey-chapters.json") as Journey;
const lessons: Lesson[] = readdirSync(join(root, "lessons"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => read(`lessons/${f}`))
  .sort((a, b) => a.day - b.day);

const appSkills = Object.keys(journey.appFeatures).filter((k) => !k.startsWith("$"));
const libraryIdsOf = (l: Lesson) => [...new Set(l.skills.flatMap((s) => map[s] ?? []))];

describe("journey plan file", () => {
  it("matches the schema", () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    for (const f of readdirSync(join(root, "schema"))) ajv.addSchema(read(`schema/${f}`));
    const v = ajv.getSchema("https://electricguitar101.dev/schema/journey-chapters.schema.json")!;
    v(journey);
    expect(v.errors ?? []).toEqual([]);
  });
  it("plans only existing skills", () => {
    for (const id of [...Object.values(journey.chapters).flat(), ...appSkills])
      expect(byId.has(id), id).toBe(true);
  });
});

describe("lessons teach library prerequisites first", () => {
  it("covers every need by the lesson's day (app features count from day 1)", () => {
    const covered = new Set(appSkills);
    for (const day of [...new Set(lessons.map((l) => l.day))]) {
      const today = lessons.filter((l) => l.day === day);
      today.forEach((l) => libraryIdsOf(l).forEach((id) => covered.add(id)));
      for (const l of today)
        for (const id of libraryIdsOf(l))
          for (const n of byId.get(id)?.needs ?? [])
            expect(covered.has(n), `${l.id} uses ${id}, which needs ${n} (not taught by day ${day})`).toBe(true);
    }
  });

  it.each(lessons.map((l) => [l.id, l] as const))(
    "%s: new skill has a teacher's note for the whisper card",
    (_, l) => {
      const withNotes = (map[l.newSkill] ?? []).filter((id) => (byId.get(id)?.notes?.length ?? 0) > 0);
      expect(withNotes.length, `${l.newSkill} → ${map[l.newSkill]}`).toBeGreaterThan(0);
    },
  );
});

describe("★ in the library docs", () => {
  it("marks inJourney exactly for skills the journey covers", () => {
    const covered = new Set([
      ...lessons.flatMap(libraryIdsOf),
      ...Object.values(journey.chapters).flat(),
      ...appSkills,
    ]);
    for (const s of library.skills) expect(s.inJourney, s.id).toBe(covered.has(s.id));
  });
});
