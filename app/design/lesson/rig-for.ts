import type { Lesson, Section } from "../_data/lesson";

/** Knob value (0 to 10) for a clock position: 7 o'clock is 0, 12 is 5, 5 is 10. */
function knobFromClock(setting: string | undefined) {
  const h = Number(setting?.match(/(\d+) o'clock/)?.[1]);
  if (!h) return undefined;
  return h >= 7 ? h - 7 : h + 5;
}

/** The rig a step asks for, read from the lesson. Low gain and any pickup unless it says otherwise. */
export function rigFor(section: Section, lesson: Lesson) {
  const pickup = section.rigCallouts?.find((c) => c.control === "pickup-selector");
  const gain = section.rigCallouts?.find((c) => c.control === "amp-gain") ?? lesson.rigNotes.find((c) => c.control === "amp-gain");
  const vol = lesson.rigNotes.find((c) => c.control === "guitar-volume");
  const position: "neck" | "bridge" | "any" = /neck/i.test(pickup?.setting ?? "") ? "neck" : /bridge/i.test(pickup?.setting ?? "") ? "bridge" : "any";
  return { pickup, gain, vol, position, gainValue: knobFromClock(gain?.setting) ?? 2 };
}
