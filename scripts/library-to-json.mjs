#!/usr/bin/env node
// Converts the skill library markdown (docs/library/*.md) into content/library/skills.json.
// Usage: node scripts/library-to-json.mjs [libraryDir] [outFile]
// The markdown stays the readable version; the JSON is what lessons, songs, side quests and
// test-outs reference (content/schema/skill-library.schema.json).
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";

const dir = process.argv[2] ?? "docs/library";
const out = process.argv[3] ?? "content/library/skills.json";

const ID = /^[A-Z]{2}-[0-9]{3}$/;
const domains = [];
const skills = [];

for (const file of readdirSync(dir)
  .filter((f) => /^\d\d-.*\.md$/.test(f))
  .sort()) {
  const lines = readFileSync(join(dir, file), "utf8").split("\n");
  const head = lines.find((l) => l.startsWith("# "));
  const m = head?.match(/^# ([A-Z]{2}) · (.+)$/);
  if (!m) throw new Error(`${file}: first heading must be "# XX · Name"`);
  const [, code, name] = m;
  domains.push({ id: code, name: name.trim(), file: `docs/library/${file}` });

  const byId = new Map();
  let note = null; // { ids, text }
  const flush = () => {
    if (!note) return;
    for (const id of note.ids) {
      const s = byId.get(id) ?? skills.find((x) => x.id === id);
      if (!s) throw new Error(`${file}: note for unknown skill ${id}`);
      (s.notes ??= []).push(note.text.trim());
    }
    note = null;
  };

  for (const line of lines) {
    const row = line.match(/^\|\s*([A-Z]{2}-[0-9]{3})\s*\|(.*)\|\s*$/);
    if (row) {
      const cells = row[2].split("|").map((c) => c.trim());
      if (cells.length !== 5)
        throw new Error(
          `${file}: ${row[1]} has ${cells.length + 1} cells, want 6`,
        );
      const [skill, tier, needs, doneWhen, check] = cells;
      const needList =
        needs === "–" || needs === "-" || needs === ""
          ? []
          : needs.split(/,\s*/);
      for (const n of needList)
        if (!ID.test(n)) throw new Error(`${file}: ${row[1]} bad need "${n}"`);
      const checkMode = check.replace("★", "").replace("in journey", "").trim();
      const s = {
        id: row[1],
        domain: code,
        name: skill,
        tier,
        needs: needList,
        doneWhen,
        check: checkMode,
        inJourney: check.includes("★"),
      };
      skills.push(s);
      byId.set(s.id, s);
      continue;
    }
    const n = line.match(
      /^- \*\*([A-Z]{2}-[0-9]{3}(?:,\s*[A-Z]{2}-[0-9]{3})*)\*\*\s*(.*)$/,
    );
    if (n) {
      flush();
      note = { ids: n[1].split(/,\s*/), text: n[2] };
      continue;
    }
    if (note && /^\s+\S/.test(line)) {
      note.text += " " + line.trim();
      continue;
    }
    flush();
  }
  flush();
}

mkdirSync(dirname(out), { recursive: true });
const doc = {
  $schema: "../schema/skill-library.schema.json",
  version: 1,
  status: "draft",
  source: "docs/library/*.md (regenerate with scripts/library-to-json.mjs)",
  domains,
  skills,
};
writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
console.log(
  `${skills.length} skills, ${skills.filter((s) => s.notes).length} with notes, ${skills.filter((s) => s.inJourney).length} in journey -> ${out}`,
);
