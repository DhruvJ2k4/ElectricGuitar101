import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";
import { renderDomain } from "../../scripts/library-docs.mjs";

type Skill = {
  id: string;
  skill: string;
  tier: "T0" | "T1" | "T2" | "T3" | "T4";
  needs: string[];
  doneWhen: string;
  check: string;
  inJourney: boolean;
};
type Domain = {
  code: string;
  name: string;
  doc: string;
  intro: string;
  skills: Skill[];
  notes: { skills: string[]; text: string }[];
};
type Lesson = {
  id: string;
  day: number;
  libraryNewSkill: string;
  librarySkills: string[];
};

const content = join(__dirname, "..");
const repo = join(content, "..");
const read = (p: string) => JSON.parse(readFileSync(join(content, p), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: false }).compile(
  read("schema/library-domain.schema.json"),
);

const files = readdirSync(join(content, "library/domains"))
  .filter((f) => f.endsWith(".json"))
  .sort();
const domains: Domain[] = files.map((f) => read(`library/domains/${f}`));
const skills = domains.flatMap((d) => d.skills);
const byId = new Map(skills.map((s) => [s.id, s]));
const tierNum = (t: string) => Number(t.slice(1));
const lessons: Lesson[] = readdirSync(join(content, "lessons"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => read(`lessons/${f}`));

describe.each(domains.map((d, i) => [files[i], d] as const))(
  "library domain %s",
  (file, d) => {
    it("matches the schema", () => {
      expect(validate(d), JSON.stringify(validate.errors)).toBe(true);
    });
    it("file name matches doc, and IDs use the domain code", () => {
      expect(file).toBe(`${d.doc}.json`);
      for (const s of d.skills) expect(s.id.startsWith(`${d.code}-`)).toBe(true);
    });
    it("generated doc is up to date (run npm run library:docs)", () => {
      const doc = readFileSync(join(repo, "docs/library", `${d.doc}.md`), "utf8");
      expect(doc).toBe(renderDomain(d));
    });
  },
);

describe("skill library as a whole", () => {
  it("has unique skill IDs and domain codes", () => {
    expect(new Set(skills.map((s) => s.id)).size).toBe(skills.length);
    expect(new Set(domains.map((d) => d.code)).size).toBe(domains.length);
  });

  it("only needs skills that exist, at the same or a lower tier", () => {
    for (const s of skills)
      for (const n of s.needs) {
        const need = byId.get(n);
        expect(need, `${s.id} needs missing ${n}`).toBeDefined();
        expect(tierNum(need!.tier), `${s.id} (${s.tier}) needs ${n} (${need!.tier})`).toBeLessThanOrEqual(
          tierNum(s.tier),
        );
      }
  });

  it("has no prerequisite loops", () => {
    const state = new Map<string, "visiting" | "done">();
    const visit = (id: string, path: string[]) => {
      if (state.get(id) === "done") return;
      expect(state.get(id), `loop: ${[...path, id].join(" → ")}`).not.toBe("visiting");
      state.set(id, "visiting");
      for (const n of byId.get(id)?.needs ?? []) visit(n, [...path, id]);
      state.set(id, "done");
    };
    for (const s of skills) visit(s.id, []);
  });

  it("tags teacher's notes only with existing skills", () => {
    for (const d of domains)
      for (const n of d.notes)
        for (const t of n.skills) expect(byId.has(t), `note tag ${t}`).toBe(true);
  });
});

describe("lessons pull from the library", () => {
  const sorted = [...lessons].sort((a, b) => a.day - b.day);

  it.each(sorted.map((l) => [l.id, l] as const))("%s uses existing skills", (_, l) => {
    expect(l.librarySkills).toContain(l.libraryNewSkill);
    for (const id of l.librarySkills) {
      expect(byId.has(id), `${l.id}: unknown ${id}`).toBe(true);
      expect(byId.get(id)!.inJourney, `${id} is taught in ${l.id} but not marked inJourney`).toBe(true);
    }
  });

  it("teaches every prerequisite before (or with) the skill that needs it", () => {
    const covered = new Set<string>();
    for (const day of [...new Set(sorted.map((l) => l.day))]) {
      const today = sorted.filter((l) => l.day === day);
      today.forEach((l) => l.librarySkills.forEach((s) => covered.add(s)));
      for (const l of today)
        for (const id of l.librarySkills)
          for (const n of byId.get(id)?.needs ?? [])
            expect(covered.has(n), `${l.id} uses ${id}, which needs ${n} (not taught by day ${day})`).toBe(true);
    }
  });
});

describe("journey coverage", () => {
  const journey = read("library/journey-chapters.json") as {
    chapters: Record<string, string[]>;
    appFeatures: Record<string, string>;
  };
  const covered = new Set<string>([
    ...lessons.flatMap((l) => l.librarySkills),
    ...Object.values(journey.chapters).flat(),
    ...Object.keys(journey.appFeatures).filter((k) => !k.startsWith("$")),
  ]);

  it("plans only existing skills", () => {
    for (const id of covered) expect(byId.has(id), id).toBe(true);
  });

  it("marks inJourney exactly for skills the journey covers (the ★ in the docs)", () => {
    for (const s of skills) expect(s.inJourney, s.id).toBe(covered.has(s.id));
  });
});

describe("teacher's whisper card", () => {
  const notesFor = (id: string) => domains.flatMap((d) => d.notes).filter((n) => n.skills.includes(id));
  it.each(lessons.map((l) => [l.id, l] as const))("%s has at least one note for its new skill", (_, l) => {
    expect(notesFor(l.libraryNewSkill).length, l.libraryNewSkill).toBeGreaterThan(0);
  });
});
