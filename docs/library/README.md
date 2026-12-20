# The Skill Library

Status: **draft v1.1** (data + journey links) · started 2026-12-20 · owner: Claude (upkeep), Dhruv (decisions)

The library is the master list of everything an electric guitarist needs, from "just unboxed it"
to "can hold their own in a band". Lessons, side quests, test-outs, tips and badges are **pulled
from it**. It is not shown to learners as-is.

It is written the way a teacher with 40 years on the instrument would pass it on: the skills, the
order they click in, what "done" really sounds like, and the small things a teacher says across
the room that you rarely find in a video ("your thumb's creeping over the neck again",
"turn the gain down, you're hiding behind it").

## Where it lives

- **Source of truth:** `content/library/domains/*.json` (schema `content/schema/library-domain.schema.json`).
- **These domain docs are generated** from the JSON with `npm run library:docs`. Don't edit them by hand; `content/library/library.test.ts` fails if they drift.
- **Lessons link to it:** every lesson has `libraryNewSkill` and `librarySkills`, and the test checks each prerequisite is taught by then.
- **Journey coverage:** `content/library/journey-chapters.json` (planned skills for Chapters 3–13 plus app features) and the gap report in [journey-coverage.md](journey-coverage.md) (`node scripts/library-coverage.mjs`).

## How the library is organised

```
Domain (15)  →  Skill (ID, tier, prereqs, done-when, check)  →  Teacher's notes (tagged to skill IDs)
```

### Domains

| Code | File | Covers |
|---|---|---|
| GR | [01-rig-and-gear.md](01-rig-and-gear.md) | The guitar, the amp, cables, tuning, strings, setup, pedals, noise, care |
| TN | [02-tone.md](02-tone.md) | Dialling sounds: gain staging, EQ, pickups, knobs, effects, matching a record |
| BD | [03-body-and-health.md](03-body-and-health.md) | Posture, straps, tension, pain, hearing, endurance |
| FH | [04-fretting-hand.md](04-fretting-hand.md) | Fretting, stretches, barre, legato, muting, independence |
| PK | [05-picking-hand.md](05-picking-hand.md) | Pick grip, alternate/economy/hybrid picking, strumming, string crossing, palm muting |
| RT | [06-rhythm-and-time.md](06-rhythm-and-time.md) | Pulse, subdivisions, strumming grids, syncopation, feel, groove |
| CH | [07-chords.md](07-chords.md) | Power, open, barre, triads, sevenths, voicings, chord changes |
| LX | [08-lead-and-expression.md](08-lead-and-expression.md) | Bends, vibrato, slides, phrasing, dynamics, soloing vocabulary |
| FB | [09-fretboard-and-scales.md](09-fretboard-and-scales.md) | Note names, pentatonic, major/minor, CAGED, modes, arpeggios |
| TH | [10-theory.md](10-theory.md) | Applied theory: intervals, keys, chord building, progressions, function |
| EA | [11-ear.md](11-ear.md) | Ear training, learning by ear, transcription, tuning by ear |
| RD | [12-reading.md](12-reading.md) | Tab, rhythm reading, chord charts, Nashville numbers, standard notation basics |
| ST | [13-styles.md](13-styles.md) | Genre toolkits: blues, rock, punk, metal, funk, indie, pop, country, Indian film/rock, reggae, jazz taste |
| PC | [14-practice-craft.md](14-practice-craft.md) | How to practise, plateaus, motivation, learning songs, memory |
| MU | [15-musicianship.md](15-musicianship.md) | Playing with others, improvising, writing, recording, performing |

### Tiers

A tier is where a skill usually lands for a self-taught learner practising most days. They are
ranges, not promises (see `docs/curriculum/pain-points.md` for how the app talks about time).

| Tier | Name | Typical time playing | In our journey |
|---|---|---|---|
| T0 | Day one | first session | Bedroom, lesson 1 |
| T1 | Foundation | first ~3 months | Bedroom → Stage (Chapters 1–13, MVP) |
| T2 | Developing | 3–12 months | Arena and the next phases |
| T3 | Intermediate | 1–3 years | Later phases, style tracks, Library mini-courses |
| T4 | Advanced | 3+ years | Masterclass content; pick-and-choose, not a path |

### Skill entry

Every skill is one table row:

| Field | Meaning |
|---|---|
| **ID** | `DOMAIN-NNN`, stable forever. Lessons reference it in `skills[]` / `newSkill` once we move to data |
| **Skill** | What the hands (or ears) can do, in plain words |
| **Tier** | T0–T4 |
| **Needs** | Prerequisite skill IDs. Only the direct ones |
| **Done when** | An observable pass line, with a tempo or count where it matters. This becomes the lesson check |
| **Check** | `mic` = the app can hear it (pitch, onset, timing, noise) · `self` = self-check question · `both` |

Teacher's notes sit under each domain's table, each tagged with the skill IDs it belongs to, so a
lesson that teaches `FH-004` can pull every note tagged `FH-004` as a tip, a "teacher's whisper"
card or a side-quest twist.

## How lessons pull from it

1. A chapter picks the skills it teaches from the library (order respects **Needs**).
2. Each lesson takes one skill as `newSkill`; its **Done when** becomes the `check`.
3. Teacher's notes for that skill become step copy, "why" tips and fault fixes.
4. Skills already taught go into the spaced review pool.
5. Badges and test-outs reference skill IDs, so they never drift from what was taught.

The existing curriculum map (`docs/curriculum/map.md`) covers T0–T1. Skills the journey covers
(lessons, planned chapters, app features) are marked **★** in the domain files; a test keeps
the ★ in sync with `journey-chapters.json`.

In the lesson player, one teacher's note tagged with the lesson's `libraryNewSkill` shows as the
**teacher's whisper card** (Dhruv, 2026-12-20). Reading music beyond tab, rhythm and chord charts
(`RD-008`, `RD-011`) is an **optional track**, and Indian music is its own **style track**
(`ST-020`–`ST-022`, with `LX-031`, `FB-027`, `TH-024`, `MU-028`).

## What we benchmarked against

We looked at how other courses structure the same ground, to make sure nothing an electric
player needs is missing. We are not copying their material; the order, the pass lines and the
notes here are our own.

| Source | Structure | What it does well | What it leaves out that we cover |
|---|---|---|---|
| JustinGuitar (free site + app) | Grades 1–9: beginner (1–3), intermediate (4–6), advanced; plus blues, rock, theory, ear, transcribing courses | Clear "grades", consolidation weeks, one-minute changes | Electric rig and amp specifics come late; little on noise control and gain staging |
| Fender Play | Path → Level → Course → Lesson, by genre (rock, blues, pop, folk, country) | Song-first, short videos | Thin on technique depth, ear and theory past basics |
| Guitar Tricks | Core Learning System: Fundamentals 1–2, then genre tracks | Big style catalogue | Generic practice advice; feedback is one-way |
| Rockschool / RSL graded exams (Debut–Grade 8) | Pieces + technical work (scales, arpeggios, chords) + ear tests + "session skills" (improvise, play back) | Concrete pass lines per grade, session skills | Exam-shaped; no habit design; rig coaching is outside scope |
| Berklee Online | Courses: Guitar Fundamentals, Classic Rock, Metal, Funk/R&B soloing, Getting Your Guitar Sound, Improvisation | Theory and tone taught properly | University pacing; assumes a teacher and hours a day |
| Musicians Institute | Core: technique, performance, reading, harmony/theory/ear; electives incl. gear mastery, metal, melodic soloing | Treats reading, ear, gear as core | Career-track depth, not a beginner path |
| Troy Grady (Cracking the Code) | Picking-motion science: escape motion, pickslanting, wrist/elbow motions | Explains *why* fast picking works or doesn't | Narrow by design; we fold its ideas into PK |
| YouTube teachers (Marty Music, Andy Guitar, Paul Davids, Ben Eller, Steve Stine and many more) | Playlists by topic and song | Personality, song demand | No order, no checks, no memory of what you know |
| r/guitarlessons, r/Guitar, r/guitarpedals "wish I knew" threads | Crowd wisdom | The stuff teachers say off-camera | Unordered, sometimes wrong; we keep only what a seasoned teacher would sign off on |

Recurring community advice that made it into the notes (paraphrased, not quoted): short daily
sessions beat long weekly ones; learn to mute early and with light pressure; use a metronome from
the start; learn whole songs early, not just changes; record yourself; triads unlock the neck;
a cheap professional setup makes a cheap guitar play like a better one; tension, not lack of
talent, is behind most speed walls.

Sources looked at (2026-12-20): justinguitar.com grade system pages; fender.com/play and Fender
Play support articles on Path/Level/Course; guitartricks.com Core Learning System;
RSL/Rockschool electric guitar syllabus listings (rslawards.com, AMEB); online.berklee.edu guitar
course list; mi.edu online guitar programme; troygrady.com primer; MusicRadar "50 tone tips";
Soundfly "common electric guitar mistakes"; Reverb "volume and tone knobs"; r/guitarlessons
"tips you wish you knew" thread.

## Rules for editing the library

- IDs never change or get reused. Retire a skill by marking it `(retired)`.
- Tiers and order can move; record why in the domain file's changelog line.
- No invented stats, quotes or testimonials. "Usually" and "most players" are opinions from
  teaching experience and are labelled that way.
- Copyrighted songs are named only as listening references for a style ("think of the riff
  style of..."), never as tab content, until licensing is decided.

## Size

15 domains, **389 skills** and **260 teacher's notes**. 123 skills are covered by the
90-day journey (★). T4 is thin on purpose: advanced players pick and choose, so it grows from
learner demand rather than up front.

Integrity (tested): unique IDs, every **Needs** ID exists, no skill needs a higher-tier skill, no
prerequisite loops, note tags exist, generated docs match the JSON, lessons respect prerequisites.
