import raw from "@/content/lessons/L1-01-first-frets-low-e.json";

/* Minimal view of the lesson schema that the wireframes need. Source of truth: content/schema. */
export type Note = { string: number; fret: number; beat: number; duration: number; pick?: string; finger?: number };
export type Exercise = { id: string; name: string; timeSignature: string; bars: number; notes: Note[] };
export type RigCallout = { control: string; setting: string; why: string };
export type Section = {
  type: string;
  title: string;
  minutes: number;
  playing: boolean;
  tempoBpm?: number;
  steps: string[];
  exercise?: Exercise;
  rigCallouts?: RigCallout[];
  logPrompt?: string;
};
export type Lesson = {
  id: string;
  level: number;
  day: number;
  title: string;
  summary: string;
  durationMinutes: number;
  playingMinutes: number;
  theory: string[];
  sections: Section[];
  rigNotes: RigCallout[];
  whatsNormal: { today: string; struggle: string; typicalDuration: string; whatToDo: string };
  check: {
    exerciseRef: string;
    instructions: string[];
    passCriteria: { tempoBpm: number; passes: number; minNoteAccuracy: number; timingToleranceMs: number };
    onPass: string;
    onMiss: string;
    selfCheckAlternative: { instructions: string; questions: string[]; passRule: string };
  };
  noTimeVariant: { minutes: number; tempoBpm: number; steps: string[]; keepsStreak: boolean; advancesMap: boolean };
};

export const lesson: Lesson = raw;

export const sectionLabel: Record<string, string> = {
  warmup: "Warm-up",
  review: "Review",
  "new-skill": "New skill",
  apply: "Apply",
  check: "Check",
  log: "Log",
};

export function findExercise(id: string): Exercise | undefined {
  return lesson.sections.find((s) => s.exercise?.id === id)?.exercise;
}

/** Self-check pass rule for L1-01: "Yes to at least two, including the second." */
export function selfCheckPasses(answers: (boolean | null)[]): boolean {
  const yes = answers.filter((a) => a === true).length;
  return yes >= 2 && answers[1] === true;
}

export const controlLabel: Record<string, string> = {
  "amp-gain": "Amp gain",
  "guitar-volume": "Guitar volume",
  "pickup-selector": "Pickup selector",
};
