# W2 · Content schemas

Status: **draft for review** · 2026-12-20 · branch `feat/content-schemas` (PR #5 into `main`, merge after PR #4)

## Goal

Every kind of curriculum data has one JSON Schema in `content/schema/`, real files that pass it,
and tests that catch broken links between files. The lesson player (W5), song arrangements (W4),
side quests, test-outs and the paywall all read from these, never from hard-coded components.

## What exists after this branch

| Type | Schema | Files | Status |
|---|---|---|---|
| Lesson | `lesson.schema.json` (from W3, unchanged) | `content/lessons/*.json` (7, Bedroom) | existed |
| Chapter | `chapter.schema.json` (from W3, unchanged) | `content/chapters/*.json` (Ch 1-2) | existed |
| Badge | `badge.schema.json` (unchanged) | `content/badges/badges.json` (40) | existed, one ref fixed |
| **Shared defs** | `common.schema.json` | – | new |
| **Skill library** | `skill-library.schema.json` | `content/library/skills.json` (388 skills, 260 notes) | new, generated from W16 markdown |
| **Lesson skill map** | `lesson-skills.schema.json` | `content/library/lesson-skills.json` (11 slugs) | new |
| **Song** | `song.schema.json` | `content/songs/*.json` (the 6 Bedroom options) | new, arrangements still `needed` |
| **Side quest** | `side-quest.schema.json` | `content/side-quests/*.json` (6 templates) | new |
| **Test-out** | `test-out.schema.json` | `content/test-outs/*.json` (Ch 2, Ch 3, Garage phase) | new |
| **Access (free + paywall)** | `access.schema.json` | `content/access/access.json` | new |

Tests: `content/content.test.ts` (new) + the existing lesson, badge and lab tests. 240 pass, 1 skipped.

## Key decisions (Claude's, reversible)

1. **Paywall lives in one file.** `access.json` says which chapters and Library songs are free,
   what Free/Basic/Premium each get, and the four paywall moments (taster offer, Lesson 1 offer,
   placed-learner offer, hard paywall after the Ch 2 song day). Lessons and songs carry no
   paywall flags, so moving the wall is a one-line change. Prices stay in the payment tool.
2. **Songs are one file each** and double as Library mini-courses: metadata, prerequisites
   (library skill ids), tone preset, sections (one per lesson piece), and an `arrangement` slot that
   W4 fills. A song can't be marked `ear-checked` without a name and date.
3. **Library ids, not new slugs.** Songs, side quests and test-outs point at skill library ids
   (`FH-005`). Lessons keep their short slugs (the prototype imports them); `lesson-skills.json`
   maps each slug to library ids, and a test fails if a lesson uses an unmapped slug.
4. **Markdown stays the readable library.** `scripts/library-to-json.mjs` turns
   `docs/library/*.md` into `skills.json`. Tests check needs exist, are never a higher tier, and have
   no cycles.
5. **Test-outs follow the journey rules:** previous chapter's song at Slow + two skill checks,
   no XP, no badges, self-check always allowed. Phase test-out = the previous stage song.
6. **Lesson and chapter schemas untouched** so the W3 thread can keep writing lessons without
   conflicts. Chapter song options still repeat song metadata; a test keeps both in step.

## Cross-file checks the tests enforce

- Every chapter song option has a song file with the same title, artist, licence, route, gain,
  city, vibe and pieces.
- Every lesson skill slug is mapped; every library id anywhere exists.
- Test-outs sample the chapter before the one they open, using exercises that exist.
- The hard paywall is the last free chapter's song day; paywall lessons are free lessons; free
  Library songs exist and are at most 3.
- Plans only ever add (Basic ⊇ Free, Premium ⊇ Basic).
- Badge refs point at real lessons and side quests.
- Negative cases: the schemas reject a closable hard paywall, an XP-giving test-out, a side quest
  that moves the map, an unlicensed song with no verify note.

## Notes for other workstreams

- **W4 arrangements:** fill `arrangement` in `content/songs/<id>.json` (notes/strokes reuse the
  lesson exercise shapes), set `arrangementStatus`, and pick the 3 free Library songs in
  `access.json`.
- **W16 library:** `GR-002` has "self ★ in journey" in its Check cell; the converter tolerates it.
  Re-run the script after library edits.
- **W3 lessons:** new skill slugs need a line in `lesson-skills.json`.
- **Badges:** `first-sound` now points at `L0-01-setup` (was `L0-01`).
- Type check needs `npx next typegen` first on a fresh clone (`PageProps`/`LayoutProps` are generated).

## Open / next

- Slim chapter `songOptions` down to `{ id, pieces }` once W3 is idle (song files become the only
  source of metadata).
- TypeScript types for the content (generate from schemas) when W5 starts the lesson player.
- Side quest templates and test-outs are drafts; Dhruv reviews with the lessons.
