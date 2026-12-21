#!/usr/bin/env node
// Gap report for the skill library against the journey: does the journey teach every
// prerequisite in time, does it use skills above Foundation tier, which Foundation skills have
// no home? Journey = written lessons (via content/library/lesson-skills.json) + planned chapters
// and app features (content/library/journey-chapters.json).
// Usage: node scripts/library-coverage.mjs            (report)
//        node scripts/library-coverage.mjs --sync     (also set ★ in docs/library/*.md; then
//                                                      run scripts/library-to-json.mjs)
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const skills = read("content/library/skills.json").skills;
const byId = new Map(skills.map((s) => [s.id, s]));
const map = read("content/library/lesson-skills.json").map;
const journey = read("content/library/journey-chapters.json");
const app = Object.keys(journey.appFeatures).filter((k) => !k.startsWith("$"));
const lessons = readdirSync("content/lessons")
  .filter((f) => f.endsWith(".json"))
  .map((f) => read(join("content/lessons", f)));

const steps = [];
for (const ch of [...new Set(lessons.map((l) => l.chapter))].sort((a, b) => a - b)) {
  const ids = lessons.filter((l) => l.chapter === ch).flatMap((l) => l.skills.flatMap((s) => map[s] ?? []));
  steps.push({ ch, ids: [...new Set(ids)] });
}
for (const [ch, ids] of Object.entries(journey.chapters)) steps.push({ ch: Number(ch), ids });
steps.sort((a, b) => a.ch - b.ch);

const covered = new Set(app);
const late = [], above = [];
for (const { ch, ids } of steps) {
  ids.forEach((i) => covered.add(i));
  for (const id of ids) {
    const s = byId.get(id);
    if (s.tier > "T1") above.push(`Ch ${ch}: ${id} ${s.name} (${s.tier})`);
    for (const n of s.needs) if (!covered.has(n)) late.push(`Ch ${ch}: ${id} needs ${n} ${byId.get(n).name}`);
  }
}
const homeless = skills.filter((s) => s.tier <= "T1" && !covered.has(s.id));
const out = (t, xs) => console.log(`\n## ${t} (${xs.length})\n` + (xs.length ? xs.map((x) => `- ${x}`).join("\n") : "- none"));
out("Prerequisite taught too late or never", late);
out("Above Foundation tier", above);
out("Foundation skills not in the journey", homeless.map((s) => `${s.id} ${s.name} (${s.tier})`));
console.log(`\nCovered: ${covered.size} skills.`);

if (process.argv.includes("--sync")) {
  for (const f of readdirSync("docs/library").filter((f) => /^\d\d-.*\.md$/.test(f))) {
    const p = join("docs/library", f);
    const text = readFileSync(p, "utf8").replace(
      /^(\| ([A-Z]{2}-\d{3}) \|.*\| )(mic|self|both)(?: ★(?: in journey)?)? \|$/gm,
      (_, pre, id, check) => `${pre}${check}${covered.has(id) ? " ★" : ""} |`,
    );
    writeFileSync(p, text);
  }
  console.log("★ synced in docs/library. Now run: node scripts/library-to-json.mjs");
}
