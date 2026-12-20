# Bedroom lessons: Chapters 1 and 2 (W3)

Status: **draft** · v2, 2026-12-20 · every lesson stays `status: draft` until Dhruv marks it `reviewed`.
Branch: `feat/chapter-1-lessons` (from `feat/roadmap`).

## What changed in v2 (Dhruv, 2026-12-20)

> "Chapter 1, and even 2, should be simpler, quicker, but with a 100x-looking result… the paywall should be
> right after the fun part." He asked for the recommended picks and the simplest version that still sounds cool.

1. **The Bedroom is one week, not two.** Ch 1 = 3 lessons + song day (days 1–4). Ch 2 = 2 lessons + song day
   (days 5–7). The paywall comes after the Ch 2 song (pricing decision, 2026-12-20), so about day 8.
2. **Song mode from day 1.** Drills stay clean so mistakes are audible. Every song piece is played with the
   band, a little crunch and the bridge pickup, so a one-string riff sounds like a record.
3. **Hear yourself.** Both song days end by playing back your best run mixed with the band, kept on device.
4. Cut to keep it short: the open-strings lesson (`L0-02`, now one step in `L1-03`) and the stop-the-ring
   lesson (`L1-04`, now steps in `L1-01`). Their drills come back later as side quests.
5. Batch C1 answered as recommended: one-finger slide on day 3, quick note with 3 taps, tune-alone in the
   song-day warm-up, song-day pass line about 70% of notes.

## The week

| Day | Lesson | New skill | Min | Song piece |
|---|---|---|---|---|
| 1 | `L0-01-setup` First sound, tune up, first riff | Tuning | 20.5 | Ch 1 · 1 opening, with the band |
| 2 | `L1-01-first-frets-low-e` First fretted notes, on the click | One finger per fret, clean stops | 21.5 | Ch 1 · 2 second phrase |
| 3 | `L1-05-slide-up-the-string` Slide up the string | One-finger slide | 22.5 | Ch 1 · 3 the reach |
| 4 | `L1-06-ch1-song-day` **Song day** | Keep going after a mistake | 20 | Ch 1 · 4 whole song, play-back |
| 5 | `L1-02-alternate-picking` Down-up | Alternate picking (pick the Ch 2 song) | 21.5 | Ch 2 · 1 opening riff |
| 6 | `L1-03-string-crossing-first-riff` Cross strings | E to A and back | 23.5 | Ch 2 · 2 the A-string part |
| 7 | `L1-07-ch2-song-day` **Bedroom stage** | Come in with the band | 19 | Ch 2 · 3 whole riff, play-back |
| → | Paywall, after the celebration | | | |

Every lesson is 19–24 minutes and over 95% playing (the rule is 70%).

## Songs

The learner picks one of three songs at the first lesson of each chapter. Each lesson's `apply` section
has a `songPiece`; the chapter file says what that piece is for each option. Every apply section also has
an original exercise for the same move, so lessons work before W4 delivers ear-checked arrangements.

| Chapter | Options (all `unlicensed-dev-only`, ear check in W4) | Safety-net song |
|---|---|---|
| 1 First Sound | Seven Nation Army (Detroit) · Dhoom Machale hook (Goa) · Another One Bites the Dust bass line (London) | Ode to Joy, public domain, written out on day 4 |
| 2 Riffs in Time | Come As You Are (Aberdeen) · Pehla Nasha melody (Mussoorie) · Peter Gunn theme (Los Angeles) | Monsoon Riff, original |

No tab of a real song is in this branch.

## Hands-free flow (for the lesson player, W5/W12)

- One tap to start. Sections auto-advance after their count-in; steps are short enough to be read aloud.
- The listening check starts when the learner starts playing. The no-mic path is three yes/no questions.
- **Quick note** replaces the practice log: one question, 3 one-tap answers, or say it, or skip.

## Schema and test

- `lesson.schema.json` (optional, backward compatible): `chapter`, `kind` (`lesson`/`song-day`),
  `songPiece`, `noteChips`.
- `chapter.schema.json` plus `content/chapters/ch01-first-sound.json` and `ch02-riffs-in-time.json`.
- `content/lessons/lessons.test.ts`: schema, minute sums, playing ≥ 70%, review gaps = day difference,
  notes fit their bars, each song option covers exactly the lessons with a `songPiece`. All tests pass.
- Lesson ids stay stable (the design prototype imports them); play order comes from the chapter files.
- Conventions: a slid-to note has `technique: "slide-up"/"slide-down"` and no `pick`. Song-day checks have
  no `tempoBpm`: the tempo is the picked song's Slow tier.

## Next

- W4: arrangements and Slow tempos for the six Bedroom songs, ear-checked.
- The pre-paywall plan (`feat/pricing-study`) still says 10–14 days and 10 lessons; it should say about 7 days,
  5 lessons and 2 song days.
- Chapter 3 (Garage) lessons.
