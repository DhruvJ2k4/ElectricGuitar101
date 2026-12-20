# content/

Curriculum is data. Every file here validates against a schema in `schema/`; run `npm test`.

| Folder | What | Schema |
|---|---|---|
| `lessons/` | One daily lesson per file | `lesson.schema.json` |
| `chapters/` | Lesson order, song options, song day | `chapter.schema.json` |
| `songs/` | Song catalogue + Library mini-course + arrangement (W4) | `song.schema.json` |
| `library/skills.json` | Skill library, generated from `docs/library/*.md` by `scripts/library-to-json.mjs` | `skill-library.schema.json` |
| `library/lesson-skills.json` | Lesson skill slugs to library ids | `lesson-skills.schema.json` |
| `side-quests/` | Daily side quest templates | `side-quest.schema.json` |
| `test-outs/` | Chapter and phase test-outs | `test-out.schema.json` |
| `access/access.json` | Free content, plan entitlements, paywall moments | `access.schema.json` |
| `badges/badges.json` | Pick badges | `badge.schema.json` |

Shared ids and shapes: `schema/common.schema.json`. Cross-file checks: `content.test.ts`,
`lessons/lessons.test.ts`, `badges/badges.test.ts`. Design notes: `docs/plans/2026-12-20-content-schemas.md`.

Everything stays `status: draft` until Dhruv marks it `reviewed`.
