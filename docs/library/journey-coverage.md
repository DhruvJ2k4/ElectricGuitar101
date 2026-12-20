# Journey coverage: Chapters 1–13 against the library

Status: **draft** · 2026-12-20 · regenerate the raw report with `node scripts/library-coverage.mjs`

The gap pass Dhruv approved (2026-12-20, "go ahead with the recommended items"). It checks the
planned 90-day journey (`docs/curriculum/map.md`) skill by skill against the library: does every
skill's prerequisite come first, does the journey use skills above Foundation tier, and which
Foundation skills have no home yet.

Sources of the journey's skills:
- Chapters 1–2: the written lessons' skill slugs, mapped to library ids in
  `content/library/lesson-skills.json`.
- Chapters 3–13: `content/library/journey-chapters.json` (planned, from the map). Lessons replace
  these lists as they are written.
- `appFeatures` in the same file: Foundation skills the app teaches through a feature (streak,
  tempo tiers, sore-fingers button, welcome-back check…) rather than a lesson.

## Result

**122 library skills** are covered by Chapters 1–13 (lessons + plan + app features). The ★ in the
domain docs now means exactly this set, and a test keeps it in sync.

| Check | Before the pass | After |
|---|---|---|
| Prerequisite taught too late | 8 | 0 |
| Skills above Foundation tier | 5 | 0 |
| Foundation skills with no home | 65 | 32, each with a proposed home below |

## Fixes made in the library (reversible)

- **Chords split to match the map.** The map teaches E/A/D in Ch 7 and G/C in Ch 8, so `CH-008`
  is now "D and Dm" and a new `CH-031` "G and C" holds the hardest pair. `CH-010`, `CH-011`,
  `CH-013` prerequisites updated.
- `PK-021` accents no longer needs strumming (`PK-010`): Ch 5 accents power-chord riffs.
- `PC-013` "never stop in a take" needs only playing on the click (`RT-002`), not a full-song
  tempo skill: the Ch 1 song day teaches it.
- `LX-004` bend release needs the half-step bend, not the whole step.
- Re-tiered to T1 because the approved journey teaches them inside 90 days: `RT-025` stops,
  `LX-015` call and response, `TN-010` guitar Volume as gain, `TN-022` three-preset home base.

## Changes proposed for the curriculum map (for the lessons thread to apply)

These are in `journey-chapters.json` already; `docs/curriculum/map.md` should catch up when each
chapter is written.

| Chapter | Add | Why |
|---|---|---|
| Ch 3 | `BD-006` grip pressure, `FH-011` shifting without looking, `FB-007` fret 12 = octave | Power chords move along the neck; grip pressure is the base for stamina (Ch 13) and barre (Arena) |
| Ch 5 | `ST-001` rock rhythm as a named style skill | The Garage stage song is a rock rhythm part |
| Ch 6 | `RD-006` rhythm notation, `RD-003` tab with rhythm | Strum patterns from Ch 9 are read off rhythm |
| **Ch 7** | **`CH-010` one-minute changes move here from Ch 10** | Ch 8 anchor fingers and Ch 9 on-beat changes both build on it. Keep the Ch 10 drill as the checkpoint |
| Ch 9 | `RT-007` ties/dotted, `RT-008` syncopation | "Missed strums" patterns are ties and off-beats |
| Ch 10 | `RD-005` chord charts, `EA-007` hearing sections, `ST-013` pop rhythm | Ch 10 is "whole song, no stops" with verse/chorus form |
| Ch 11 | `TN-009` Tone knob, `FH-006` pinky | Lead tone, and box 1 uses the pinky |
| Ch 12 | `LX-003` reference the target, `LX-004` release, `LX-012` slide into notes, `RD-002` tab symbols | In-tune bends depend on hearing the target; h/p/b symbols appear in the lead tab |
| Ch 13 | `PC-006` loop the hard bit, `BD-005` standing, `GR-030` strap height | The boss is "full stage": learnt section by section and played standing |

**Decided (Dhruv, 2026-12-20): Ch 8's 3/4 fallback song is a count-in-three tip, not a skill.**
`RT-019` (3/4 and 6/8) stays T2 and out of the journey. Learners who get the 3/4 fallback see one
step: "This song counts 1-2-3, not 1-2-3-4. Count it out loud for a bar before you start."

## Homes for the remaining 32 Foundation skills

None of these need a lesson's new-skill slot. They fit side quests, whisper cards and the rig screen.

| Home | Skills |
|---|---|
| **"String day" side quest** (offered around week 4, or when the learner says strings feel dull) | `GR-008` stretch new strings, `GR-009` restring, `GR-010` dead strings, `GR-011` gauge choice |
| **Tone lab side quests** (Garage and Club, one knob per quest) | `TN-006` in-between pickups, `TN-007` EQ, `TN-011` pick attack, `TN-013` reverb, `TN-021` bedroom-volume tone |
| **Ear side quests** (2–3 min, in the tuner and song days) | `EA-002` same/different, `EA-003` sharp/flat, `EA-008` hear the chord change |
| **Teacher's whisper cards** (one per lesson, see below) | `GR-003` safe resting, `GR-014` cable care, `GR-015` wipe-down, `BD-007` tension check, `BD-008` warm up, `BD-010` hearing, `BD-011` nails, `BD-012` breaks, `PK-027` pick choice, `PC-010` goals, `PC-018` noodling vs practice, `PC-026` sleep on it |
| **Garage side quests** | `GR-019` Drop D (grunge riff quest), `MU-010` write your own riff, `FH-021` harmonics |
| **Club side quests** | `PK-022` arpeggiated chords (the "pretty" version of the chapter song), `PC-024` jam with a drum loop |
| **Warm-up pool** (already used as L1-03's "spider" warm-up; give it a slug when warm-ups become data) | `FH-027` chromatic warm-up |
| **Arena** (after day 90) | `LX-002` whole-step bends |
| **Library mini-course** | `ST-025` acoustic-to-electric (for learners who played acoustic before) |

## Decisions recorded (Dhruv, 2026-12-20: all recommended)

1. **Library is data.** The domain docs stay the readable source and `scripts/library-to-json.mjs`
   builds `content/library/skills.json` (W2's design, already on `main`). Lesson slugs map to library
   ids in `lesson-skills.json`; `content/library/library.test.ts` checks every prerequisite is
   taught first and that the ★ matches the journey (`node scripts/library-coverage.mjs --sync`).
2. **Next depth = this gap pass** (done here), before building out Advanced or more styles.
3. **Indian content stays its own style track** (`ST-020` film guitar, `ST-021` Indian rock,
   `ST-022` Sufi rock), fed by `LX-031` ornaments, `FB-027` raga-flavoured scales, `TH-024` sa-re-ga
   and taal, `MU-028` drone and tabla. Hindi song options in chapters still appear everywhere.
4. **Teacher's whisper card, one per lesson.** The lesson player shows one teacher's note tagged
   with one of the library ids its `newSkill` maps to (rotating if several). A test makes sure
   every lesson's new skill has at least one note. Tips on a failed check can come later.
5. **Reading music is an optional track.** Tab, rhythm reading and chord charts are in the core
   path; standard notation (`RD-011`) and lead sheets (`RD-008`) stay optional, T3.
6. Dhruv skims the review page and flags anything that feels off.
