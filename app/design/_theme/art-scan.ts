import fs from "node:fs";
import path from "node:path";

/**
 * Lists the art files that exist under public/art, as "<section>/<file>.webp".
 * Server only. Sync I/O, so it runs during prerender (production) or per
 * request (dev), and a dropped-in file shows up on the next build or reload.
 */
export function scanArt(): string[] {
  const root = path.join(process.cwd(), "public", "art");
  const out: string[] = [];
  let sections: fs.Dirent[] = [];
  try {
    sections = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const s of sections) {
    if (!s.isDirectory()) continue;
    try {
      for (const f of fs.readdirSync(path.join(root, s.name))) {
        if (f.endsWith(".webp")) out.push(`${s.name}/${f}`);
      }
    } catch {
      // unreadable section: treat as empty
    }
  }
  return out.sort();
}
