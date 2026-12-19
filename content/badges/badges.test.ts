import { readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";

type Badge = {
  id: string;
  number: number;
  name: string;
  family: string;
  tier: number;
  earn: { type: string; params: Record<string, unknown> };
  ladder?: { series: string; rung: number };
  hidden: boolean;
  status: string;
};

const root = join(__dirname, "..");
const schema = JSON.parse(
  readFileSync(join(root, "schema/badge.schema.json"), "utf8"),
);
const data = JSON.parse(readFileSync(join(root, "badges/badges.json"), "utf8"));
const badges: Badge[] = data.badges;

// Each earn type must carry these params so the app can evaluate it without guessing.
const requiredParams: Record<string, string[][]> = {
  lessonComplete: [["lesson"]],
  songTier: [["tier"], ["chapter", "scope", "world"]],
  songsCleared: [["tier"], ["count", "all", "oneInEveryWorld"]],
  practiceDays: [["days"]],
  weekendLessons: [["weekends"]],
  bpm: [["skill"], ["bpm", "changesPerMinute", "beatOwnBest"]],
  accuracy: [["check"]],
  questComplete: [["quest"]],
  phaseComplete: [["phase"]],
  rigAction: [["action"]],
};

// Real songs, bands and brands must never appear in badge names (licence-safe).
const banned =
  /fender|gibson|marshall|nirvana|sabbath|purple|zeppelin|rockstar|saadda|iron man|smoke on/i;

describe("badge catalogue", () => {
  it("matches the schema", () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    const validate = ajv.compile(schema);
    const ok = validate(data);
    expect(validate.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it("has unique ids and numbers 1..n", () => {
    expect(new Set(badges.map((b) => b.id)).size).toBe(badges.length);
    expect(badges.map((b) => b.number)).toEqual(badges.map((_, i) => i + 1));
  });

  it("keeps the tier pyramid: each tier has fewer badges than the one below", () => {
    const counts = [1, 2, 3, 4, 5].map(
      (t) => badges.filter((b) => b.tier === t).length,
    );
    for (let i = 1; i < counts.length; i++)
      expect(counts[i]).toBeLessThan(counts[i - 1]);
  });

  it("hides about 1 in 10 badges", () => {
    const share = badges.filter((b) => b.hidden).length / badges.length;
    expect(share).toBeGreaterThanOrEqual(0.05);
    expect(share).toBeLessThanOrEqual(0.15);
  });

  it("gives every earn type its required params", () => {
    for (const b of badges) {
      for (const anyOf of requiredParams[b.earn.type]) {
        expect(
          anyOf.some((k) => k in b.earn.params),
          `${b.id}: ${b.earn.type} needs one of ${anyOf.join("/")}`,
        ).toBe(true);
      }
    }
  });

  it("climbs tiers along each ladder, rungs 1..n", () => {
    const series = new Map<string, Badge[]>();
    for (const b of badges)
      if (b.ladder)
        series.set(b.ladder.series, [
          ...(series.get(b.ladder.series) ?? []),
          b,
        ]);
    for (const [name, rungs] of series) {
      rungs.sort((a, b) => a.ladder!.rung - b.ladder!.rung);
      expect(
        rungs.map((b) => b.ladder!.rung),
        name,
      ).toEqual(rungs.map((_, i) => i + 1));
      for (let i = 1; i < rungs.length; i++)
        expect(rungs[i].tier, name).toBeGreaterThan(rungs[i - 1].tier);
    }
  });

  it("uses no real song, band or brand names", () => {
    for (const b of badges) expect(banned.test(b.name), b.name).toBe(false);
  });

  it("stays draft until Dhruv reviews", () => {
    for (const b of badges) expect(["draft", "reviewed"]).toContain(b.status);
  });
});
