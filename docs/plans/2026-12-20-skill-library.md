# Plan: master skill library (W16)

Status: **draft v1 pushed** · 2026-12-20 · asked for by Dhruv in the project thread

## Ask
Build the "cream library": the most complete map of what an electric guitarist needs, written
from the view of a teacher with decades on the instrument, including the small pieces of
experienced knowledge a teacher drops that rarely make it into videos. Lessons and other content
get pulled from it. Benchmark against other providers' curricula, YouTube playlists and Reddit.

## What v1 is
- `docs/library/README.md`: structure, tiers, skill-entry fields, how lessons pull from it,
  benchmark table and sources.
- `docs/library/01…15-*.md`: 15 domains, 388 skills (ID, tier, prerequisites, pass line, check
  type) and 260 teacher's notes tagged to skill IDs.
- Integrity checked: every prerequisite exists, no skill needs a higher-tier one, no loops.
- 83 skills already used by Chapters 1–13 are marked ★, so gaps are visible.
- Private review page (searchable browser): linked in the thread.

## Decisions taken without Dhruv (reversible)
- Markdown first, data later: keeps it readable for review. Moves to `content/library/*.json`
  with a schema and a Vitest check once the shape is approved.
- Five tiers T0–T4 mapped to journey phases (T1 = the MVP journey).
- Indian music skills (film guitar, Indian rock, Sufi rock, raga-flavoured scales, taal, drone)
  are first-class skills, matching the "made for India" wedge, labelled as approximations where
  a raga is more than a scale.
- Songs are named only as style references; no tab content.

## Next steps
1. Dhruv's read-through and the MCQ batch in the thread.
2. Convert to data + schema + test that lessons' `skills[]` reference library IDs.
3. Re-tag existing lessons (L0-01 … L1-07) with library IDs.
4. Gap pass: Chapters 3–13 against the ★ list; plan T2 phases from the library.
5. Grow T4 and the style tracks from learner demand.
