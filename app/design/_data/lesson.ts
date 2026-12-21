import raw from "@/content/lessons/L1-01-first-frets-low-e.json";

export interface TabNote {
  string: number;
  fret: number;
  beat: number;
  duration: number;
  pick: "down" | "up";
  finger: number;
}
export interface Exercise {
  id: string;
  name: string;
  timeSignature: string;
  bars: number;
  loop: boolean;
  countInBars?: number;
  notes: TabNote[];
}
export interface RigCallout {
  control: string;
  setting: string;
  why: string;
}
export interface Section {
  type: "warmup" | "review" | "new-skill" | "apply" | "check" | "log";
  title: string;
  minutes: number;
  playing: boolean;
  tempoBpm?: number;
  /** Optional override; otherwise the player derives rounds for long steps. */
  rounds?: number;
  steps: string[];
  exercise?: Exercise;
  rigCallouts?: RigCallout[];
  logPrompt?: string;
}
export interface Lesson {
  id: string;
  level: number;
  day: number;
  title: string;
  summary: string;
  durationMinutes: number;
  playingMinutes: number;
  sections: Section[];
  rigNotes: RigCallout[];
  whatsNormal: { today: string; struggle: string; typicalDuration: string; whatToDo: string };
  check: { exerciseRef: string; onPass: string; onMiss: string; selfCheckAlternative: { questions: string[]; passRule: string } };
  noTimeVariant: { minutes: number; tempoBpm: number; steps: string[] };
}

export const LESSON = raw as unknown as Lesson;

export const SECTION_LABEL: Record<Section["type"], string> = {
  warmup: "Warm-up",
  review: "Review",
  "new-skill": "New skill",
  apply: "Apply",
  check: "Check",
  // Retired in the design UI (founder round 3): the Quick note replaced the practice log.
  log: "Note",
};

/** Exercise shown for a section; the check reuses the exercise it references. */
export function exerciseFor(section: Section, lesson: Lesson = LESSON): Exercise | undefined {
  if (section.exercise) return section.exercise;
  if (section.type === "check") {
    return lesson.sections.find((s) => s.exercise?.id === lesson.check.exerciseRef)?.exercise;
  }
  return undefined;
}
