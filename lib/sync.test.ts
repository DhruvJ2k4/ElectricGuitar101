import { describe, expect, it } from "vitest";
import { INITIAL } from "./progress";
import { mergeProgress } from "./sync";

describe("mergeProgress", () => {
  it("never loses a finished lesson from either side", () => {
    const local = { ...INITIAL, completed: ["L0-01-setup"], minutes: 15, days: ["2026-12-21"] };
    const remote = { completed: ["L1-01-first-frets-low-e"], minutes: 30, days: ["2026-12-20"] };
    const m = mergeProgress(local, remote);
    expect(m.completed.sort()).toEqual(["L0-01-setup", "L1-01-first-frets-low-e"]);
    expect(m.minutes).toBe(30);
    expect(m.days).toEqual(["2026-12-20", "2026-12-21"]);
  });
  it("keeps remote onboarding when this device hasn't onboarded", () => {
    const m = mergeProgress(INITIAL, { onboarded: true, route: "hindi", guitar: "s-style" });
    expect(m.onboarded).toBe(true);
    expect(m.route).toBe("hindi");
    expect(m.guitar).toBe("s-style");
  });
});
