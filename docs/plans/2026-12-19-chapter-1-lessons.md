# Chapter 1 lessons (W3, first chapter)

Status: **draft** · 2026-12-19 · every lesson stays `status: draft` until Dhruv marks it `reviewed`.
Branch: `feat/chapter-1-lessons` (from `feat/roadmap`).

Chapter 1, **First Sound** (Bedroom phase, Gain 1), is now complete as content data: five lessons and a
song day, plus a chapter file that holds the three song options and how each one is built up across the week.

## The week

| Day | Lesson | New skill | Min (playing) | Song piece it builds | Check |
|---|---|---|---|---|---|
| 1 | `L0-01-setup` First sound, tune up, first riff | Tuning | 20.5 (20) | 1 · the opening, two bars, no band | tuning (6 strings) |
| 2 | `L0-02-open-strings` Open strings on demand | Find any string | 22.5 (22) | 2 · the song's rhythm on the open low E, with the band | string call |
| 3 | `L1-01-first-frets-low-e` First fretted notes, on the click | One finger per fret | 23.5 (23) | 3 · the opening, fretted, on the click | Low E Stomp |
| 4 | `L1-04-stop-the-ring` **new** Stop the ring | Stopping notes on rests | 23.5 (23) | 4 · the answer phrase with its stops | Stop-and-Go Riff |
| 5 | `L1-05-slide-up-the-string` **new** Slide up the string | One-finger slide | 24.5 (24) | 5 · the reach: the song's top note as a slide | Reach Riff |
| 6 | `L1-06-ch1-song-day` **new** Song day | Keep going after a mistake | 20 (19.5) | 6 · the whole song at Slow with the band | Slow tier clear |

All six are 15–25 minutes and at least 95% playing (the rule is 70%).

## How the chapter song works in the lessons

- The learner **picks one of three songs at lesson 1**. Every lesson's `apply` section has a `songPiece`
  (order + label). The chapter file says what that piece is for each song option.
- Every `apply` section also has an **original exercise** that trains the same motion. That keeps every
  lesson playable in licence-clean builds, and it's what the app plays until W4 delivers the
  ear-checked arrangements.
- **Song day's fallback is "Ode to Joy"** (public domain), written out on the low E in G, frets 0–7, with one
  slide each way. It uses exactly this week's skills.

| Piece | Seven Nation Army (Detroit) | Dhoom Machale hook (Goa) | Another One Bites the Dust (London) |
|---|---|---|---|
| 1 | Opening motif, no band | First line of the hook | The three opening notes |
| 2 | Riff rhythm on open low E | Hook rhythm on open low E | Line's rhythm on open low E |
| 3 | Opening, fretted, on the click | First line fretted | Opening phrase fretted |
| 4 | Second half with its rests | Second line with its gaps | Second phrase with its stops |
| 5 | Slide to the top note | Hook's high note as a slide | Line's highest note as a slide |
| 6 | Whole riff loop at Slow | Full hook twice at Slow | Whole line loop at Slow |

All three are `unlicensed-dev-only` and unverified: keys, fret ranges and Slow tempos are set by W4 after an
ear check. No tab of a real song is written in this branch.

## Why lessons 4 and 5

- **Stop the ring (day 4).** All three songs live on their gaps: Seven Nation Army's rests, the hook's
  phrasing and the bass line's stops. It's also the first noise-control habit (a hand on the strings).
- **Slide up the string (day 5).** The song-picks arrangement of Seven Nation Army needs fret 8 as a
  one-finger slide, and a slide is easier than a stretch on day 5. It also stretches the map's "frets 0–3"
  for Chapter 1; `map.md` now says frets 0–8 on the low E, with a slide for the top note.

## Hands-free flow (for the lesson player, W5/W12)

The learner is holding a guitar, so lessons are written to need almost no taps:

- One tap to start. Each section auto-advances after its count-in; steps are short enough to be read
  aloud (160 characters max).
- The listening check starts when the learner starts playing; no "record" button.
- The self-check path is three yes/no questions, which can be answered by voice or tap.
- **Quick note replaces the practice log** (Dhruv's ask): one question, 3 one-tap chips, or say it out loud,
  or skip. 30 seconds, kept on device. Chips feed the reveal card ("Fingertips: a bit sore. Normal for day 3.").

## Schema and test changes

- `lesson.schema.json`, all optional and backward compatible: `chapter`, `kind` (`lesson` / `song-day`),
  `songPiece` on sections, `noteChips` on the log section.
- New `chapter.schema.json` and `content/chapters/ch01-first-sound.json`.
- New `content/lessons/lessons.test.ts`: every lesson matches the schema, minutes add up, playing ≥ 70%,
  review gaps match the day numbers, notes fit inside their bars, and each chapter's song options cover
  exactly the lessons that carry a `songPiece`. 69 tests pass.
- The two Chapter 2 lessons moved to days 7 and 8 (`L1-02`, `L1-03`) and got quick notes. Lesson ids
  stay as they were because the design prototype imports them; play order comes from the chapter file.

## Conventions added

- A **slid-to note** has `technique: "slide-up"` or `"slide-down"` and no `pick`; it starts where the
  previous note ends.
- Song day's `check.passCriteria` has no `tempoBpm`: the tempo is the picked song's Slow tier
  (`tiers.slow` × the song's tempo, from W4).

## Open for Dhruv (batch C1, ★ = Claude's pick)

1. **Lesson 5 skill:** A ★ one-finger slide (the songs reach fret 8) · B keep Chapter 1 inside frets 0–5 and
   rearrange the songs to fit · C swap lesson 5 for a second click lesson at 70 BPM
2. **Quick note:** A ★ one question + 3 chips, voice or skip · B chips only · C no note at all
3. **Song day tuning:** A ★ tune alone in the warm-up (recorded, doesn't block the song) · B tuning is a
   second pass/fail check on song day · C leave tuning out of song day
4. **Song day pass line:** A ★ get to the end with about 70% of notes right · B 80% · C just reach the end

## Next

- W4 arrangements for the three Chapter 1 songs (keys, Slow tempos, ear check).
- Chapter 2: three more lessons and a song day around `L1-02` and `L1-03`.
