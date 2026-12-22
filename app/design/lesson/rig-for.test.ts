import { describe, expect, it } from "vitest";
import setup from "@/content/lessons/L0-01-setup.json";
import type { Lesson } from "../_data/lesson";
import { rigFor } from "./rig-for";

const lesson = setup as unknown as Lesson;
const step = (type: string) => lesson.sections.find((s) => s.type === type)!;

describe("rigFor", () => {
  it("shows the pickup and gain the step asks for", () => {
    expect(rigFor(step("warmup"), lesson)).toMatchObject({ position: "neck", gainValue: 2 });
  });
  it("turns gain up for song mode", () => {
    expect(rigFor(step("apply"), lesson)).toMatchObject({ position: "any", gainValue: 4 });
  });
  it("defaults to low gain, any pickup", () => {
    expect(rigFor(step("check"), lesson)).toMatchObject({ position: "any", gainValue: 2 });
  });
});
