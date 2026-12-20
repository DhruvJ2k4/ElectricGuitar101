// Renders docs/library/NN-*.md from content/library/domains/*.json.
// Usage: node scripts/library-docs.mjs          (write)
//        node scripts/library-docs.mjs --check  (exit 1 if docs are stale)
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "content/library/domains");

export function renderDomain(d) {
  const rows = d.skills.map((s) => {
    const check = s.inJourney ? `${s.check} ★` : s.check;
    const needs = s.needs.length ? s.needs.join(", ") : "–";
    const name = s.retired ? `${s.skill} (retired)` : s.skill;
    return `| ${s.id} | ${name} | ${s.tier} | ${needs} | ${s.doneWhen} | ${check} |`;
  });
  const notes = d.notes.map((n) => `- **${n.skills.join(", ")}** ${n.text}`);
  return [
    `# ${d.code} · ${d.name}`,
    "",
    `<!-- Generated from content/library/domains/${d.doc}.json by scripts/library-docs.mjs. Edit the JSON, then run npm run library:docs. -->`,
    "",
    d.intro,
    "",
    "| ID | Skill | Tier | Needs | Done when | Check |",
    "|---|---|---|---|---|---|",
    ...rows,
    "",
    "## Teacher's notes",
    "",
    ...notes,
    "",
  ].join("\n");
}

export function loadDomains() {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  let stale = 0;
  for (const d of loadDomains()) {
    const p = join(root, "docs/library", `${d.doc}.md`);
    const out = renderDomain(d);
    if (check) {
      if (!existsSync(p) || readFileSync(p, "utf8") !== out) {
        console.error(`stale: docs/library/${d.doc}.md`);
        stale++;
      }
    } else writeFileSync(p, out);
  }
  if (stale) process.exit(1);
}
