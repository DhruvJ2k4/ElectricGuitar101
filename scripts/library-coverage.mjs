// Gap report: does the planned journey (lessons + content/library/journey-chapters.json)
// teach every library prerequisite in time, and which Foundation (T0/T1) skills are missing?
// Usage: node scripts/library-coverage.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadDomains } from "./library-docs.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skills = loadDomains().flatMap((d) => d.skills);
const byId = new Map(skills.map((s) => [s.id, s]));
const lessons = readdirSync(join(root, "content/lessons"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(root, "content/lessons", f), "utf8")));
const journey = JSON.parse(readFileSync(join(root, "content/library/journey-chapters.json"), "utf8"));
const plan = journey.chapters;
const app = Object.keys(journey.appFeatures).filter((k) => !k.startsWith("$"));

const steps = [];
for (const ch of [1, 2]) {
  const ls = lessons.filter((l) => l.chapter === ch).sort((a, b) => a.day - b.day);
  steps.push({ ch, ids: [...new Set(ls.flatMap((l) => l.librarySkills))] });
}
for (const [ch, ids] of Object.entries(plan)) steps.push({ ch: Number(ch), ids });
steps.sort((a, b) => a.ch - b.ch);

const covered = new Set(app);
const late = [], aboveTier = [], unknown = [];
for (const { ch, ids } of steps) {
  ids.forEach((i) => covered.add(i));
  for (const id of ids) {
    const s = byId.get(id);
    if (!s) { unknown.push(`Ch ${ch}: ${id}`); continue; }
    if (s.tier > "T1") aboveTier.push(`Ch ${ch}: ${id} ${s.skill} (${s.tier})`);
    for (const n of s.needs) if (!covered.has(n)) late.push(`Ch ${ch}: ${id} needs ${n} ${byId.get(n)?.skill ?? "?"}`);
  }
}
const missing = skills.filter((s) => (s.tier === "T0" || s.tier === "T1") && !covered.has(s.id));
const out = (title, xs) => console.log(`\n## ${title} (${xs.length})\n` + (xs.length ? xs.map((x) => `- ${x}`).join("\n") : "- none"));
out("Unknown IDs", unknown);
out("Prerequisite taught too late or never", late);
out("Above Foundation tier", aboveTier);
out("Foundation skills not in the journey", missing.map((s) => `${s.id} ${s.skill} (${s.tier})`));
console.log(`\nCovered: ${covered.size} skills across Chapters 1–13.`);
