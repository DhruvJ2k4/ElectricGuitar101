import { describe, expect, it } from "vitest";
import { CHAPTERS, PLAN, SONGS, getLesson, songDayTune, songLesson } from "./curriculum";

/** Every string a lesson can put on screen. */
function strings(x: unknown): string[] {
  if (typeof x === "string") return [x];
  if (Array.isArray(x)) return x.flatMap(strings);
  return x && typeof x === "object" ? Object.values(x).flatMap(strings) : [];
}
const lessons = [...PLAN.map((p) => getLesson(p.id)!), ...Object.keys(SONGS).flatMap((id) => songLesson(id) ?? [])];

it("names the tune song day really plays", () => {
  expect(CHAPTERS.map(songDayTune)).toEqual(["Ode to Joy", "Monsoon Riff"]);
});

describe("what learners can read", () => {
  it.each(lessons.map((l) => [l.id, l] as const))("%s has no notes to ourselves", (_id, l) => {
    const shown = strings({ s: l.sections, r: l.rigNotes, n: l.whatsNormal });
    expect(shown.filter((t) => /docs\/|\.md\b|personalise once|placeholder|dev builds|ear check|\bW\d+\b|TODO/i.test(t))).toEqual([]);
  });
  it.each(lessons.map((l) => [l.id, l] as const))("%s doesn't promise a recording or a song the app doesn't play", (_id, l) => {
    const shown = l.sections.flatMap((s) => [s.title, ...s.steps]);
    expect(shown.filter((t) => /plays your best run|hear yourself|the take stays|chapter \d song|your song|backing track/i.test(t))).toEqual([]);
  });
});
