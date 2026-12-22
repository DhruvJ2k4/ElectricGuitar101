import { describe, expect, it } from "vitest";
import { sessionCredit } from "./session";

const played = { playedSeconds: 600, tuneSeconds: 125, partPasses: 3, saidPlayed: true, plannedMinutes: 21 };

describe("sessionCredit", () => {
  it("counts the minutes that really ran", () => {
    expect(sessionCredit(played)).toEqual({ counted: true, minutes: 12, xp: 120, pick: true });
  });
  it("gives nothing for skipping to Finish", () => {
    expect(sessionCredit({ ...played, playedSeconds: 0, tuneSeconds: 0, partPasses: 0 })).toEqual({ counted: false, minutes: 0, xp: 0, pick: false });
  });
  it("gives nothing for sitting on the tuner and never playing a part", () => {
    expect(sessionCredit({ ...played, playedSeconds: 0, partPasses: 0 }).counted).toBe(false);
  });
  it("gives nothing when the lesson ran but the learner didn't play", () => {
    expect(sessionCredit({ ...played, saidPlayed: false })).toEqual({ counted: false, minutes: 0, xp: 0, pick: false });
  });
  it("keeps the pick for playing the main part at least once through", () => {
    expect(sessionCredit({ ...played, partPasses: 0 })).toMatchObject({ counted: true, pick: false });
  });
  it("never pays more than the lesson's planned minutes", () => {
    expect(sessionCredit({ ...played, playedSeconds: 7200 }).minutes).toBe(21);
  });
});
