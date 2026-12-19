import l001 from "@/content/lessons/L0-01-setup.json";
import l002 from "@/content/lessons/L0-02-open-strings.json";
import l101 from "@/content/lessons/L1-01-first-frets-low-e.json";
import l102 from "@/content/lessons/L1-02-alternate-picking.json";
import l103 from "@/content/lessons/L1-03-string-crossing-first-riff.json";

export type NodeKind = "lesson" | "review" | "stage";
export type NodeStatus = "done" | "current" | "locked";
export type MapNode = {
  id: string;
  kind: NodeKind;
  status: NodeStatus;
  title: string;
  day: number | string;
  minutes?: number;
  /** Sample history for done nodes: what the learner actually did. */
  history?: string;
  href?: string;
};
export type Region = { id: string; name: string; nodes: MapNode[] };

const fromLesson = (
  l: { id: string; title: string; day: number; durationMinutes: number },
  status: NodeStatus,
  extra: Partial<MapNode> = {},
): MapNode => ({ id: l.id, kind: "lesson", status, title: l.title, day: l.day, minutes: l.durationMinutes, ...extra });

/** Sample state: a learner on day 3. Lessons come from content/; review day and stage are planned. */
export const regions: Region[] = [
  {
    id: "L0",
    name: "L0 Setup",
    nodes: [
      fromLesson(l001, "done", { history: "Sample: 17 Dec · 21 min · self-checked" }),
      fromLesson(l002, "done", { history: "Sample: 18 Dec · 23 min · verified" }),
    ],
  },
  {
    id: "L1",
    name: "L1 First sounds and riffs",
    nodes: [
      fromLesson(l101, "current", { href: "/wireframes/lesson" }),
      fromLesson(l102, "locked"),
      fromLesson(l103, "locked"),
      { id: "review-1", kind: "review", status: "locked", title: "Review and song day", day: 6, minutes: 18 },
      { id: "L1-more", kind: "lesson", status: "locked", title: "3 more lessons (planned)", day: "7–9" },
      {
        id: "stage-1",
        kind: "stage",
        status: "locked",
        title: "Stage 1: riff song (Monsoon Riff)",
        day: "7–10",
        href: "/wireframes/stage",
      },
    ],
  },
  {
    id: "L2",
    name: "L2 Power chords and muting",
    nodes: [{ id: "L2-preview", kind: "lesson", status: "locked", title: "Region preview: power chords, palm muting", day: "11+" }],
  },
];

export const today = { title: l101.title, minutes: l101.durationMinutes, day: l101.day, quickMinutes: l101.noTimeVariant.minutes };
