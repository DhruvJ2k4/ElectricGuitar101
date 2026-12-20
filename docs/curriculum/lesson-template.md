# Lesson template

Every lesson in `content/lessons/` follows this template and validates against
`content/schema/lesson.schema.json`. Lessons are data. Components render them; they never
hard-code lesson content.

## Status
- `status: draft` on every new or edited lesson.
- **Only Dhruv sets `status: reviewed`**, and adds `reviewedBy` and `reviewedOn` (the schema
  requires both when `status` is `reviewed`). An agent never sets them.
- If a reviewed lesson's content changes, it goes back to `draft`.

## Skill library links
- `libraryNewSkill`: the skill library ID (`content/library/`) the lesson teaches as new. Its
  teacher's notes feed the lesson's **teacher's whisper card** (one per lesson), so it must have at
  least one note.
- `librarySkills`: every library ID the lesson uses, including the new one. Each one's library
  prerequisites must be taught by this lesson's day or earlier. `content/library/library.test.ts`
  checks both.
- The older slug fields (`newSkill`, `skills`) stay for now because the prototype imports them.

## Shape and timing

| # | Section (`type`) | Target | Allowed | Hands on guitar? |
|---|---|---|---|---|
| 1 | `warmup` | 3–5 min | 2–5 | Yes. Always starts with a tuning pass (L0-01 uses it for setup instead) |
| 2 | `review` (older skill) | ~5 min | 3–6 | Yes. Required from day 2 on |
| 3 | `new-skill` (exactly one) | 8–10 min | 6–10 | Yes, apart from a 30-second demo at most |
| 4 | `apply` (riff or song) | 5–8 min | 3–8 | Yes |
| 5 | `check` (exactly one) | 1–3 min | 1–3 | Yes |
| 6 | `log` (exactly one), shown as **Quick note** | 30 s | 0.5–1 | No |

Rules:
- `durationMinutes` is between 15 and 25 and equals the sum of the section minutes.
- `playingMinutes` (the sum of sections with `playing: true`) is **at least 70%** of
  `durationMinutes`. JSON Schema can't express the sum and ratio rules, so a content test
  (Vitest) enforces them.
- **One new skill per lesson** (`newSkill`). Everything else in `skills` is something already
  learned.
- Talking is short: a step is one instruction of 160 characters at most, readable aloud in about
  10 seconds.

## Fields by section
- **All sections:** `type`, `title`, `minutes`, `playing`, `steps[]`, plus optional `tempoBpm`,
  `targetTempoBpm`, `exercise`, `rigCallouts[]`.
- **warmup:** the first step is "Tune up" (the app's tuner opens). Then a picking or finger warm-up
  from an earlier lesson.
- **review:** points at `reviewOf[]` entries (`skill`, `fromLesson`, `daysSince`). Aim for
  spaced gaps of about 1, 3, 7 and 21 days.
- **new-skill:** what the hands do, in order: slow, then on the click, then at the target tempo.
  Name the finger and where it goes.
- **apply:** the skill inside an original riff, a public-domain melody or a song from `songs[]`.
- **check:** what the app listens for. The criteria live in the top-level `check` object.
- **log (Quick note):** `logPrompt` is one short question and `noteChips` gives 2–4 one-tap answers. The
  learner taps, says it out loud, or skips. No typing while holding a guitar.
- **apply:** `songPiece` (`order`, `label`) says which piece of the learner's picked chapter song this
  section builds. Each song option's version of the piece lives in `content/chapters/`.
- **Slides:** a slid-to note has `technique: "slide-up"` or `"slide-down"` and no `pick`.

## Exercise data (tab as data)
`exercise.notes[]`: `{ string: 1–6 (1 = high E), fret: 0–24, beat, duration, pick?, finger?,
palmMute?, technique?, accent? }`. `beat` is the start in beats from 0, and `duration` is in beats
(in 4/4, 1 = a quarter note, 0.5 = an eighth note). Gaps are rests. Chords use `chordShapes[]`
(six frets, low E to high E, -1 = not played) and `strokes[]`. Each exercise has a `licence`:
`original` or `public-domain`. Real-song parts are `unlicensed-dev-only` and never reach a
beta or public build.

## Required honesty note: `whatsNormal`
Every lesson names the likely struggle of its new skill:
`today` (what will feel hard today), `struggle`, `typicalDuration` (a range, phrased as
"usually"), `whatToDo`, and `basis: "teaching-experience"`, which marks it as experience, not
measured data. No speed promises, invented stats or learner quotes. Source material:
`pain-points.md`.

## Rig callouts
- `rigNotes[]` (lesson-wide) and `rigCallouts[]` (per section): `{ control, setting, why }`.
- `control` is a fixed enum (`amp-gain`, `pickup-selector`, `guitar-volume` and so on), so the app
  can highlight the matching knob on the learner's own rig panel and use their labels.
- Write settings as clock positions ("about 9 o'clock") or relative moves, because knob ranges
  differ between amps. Until `docs/gear.md` is filled in, the text says "your amp's Gain knob".
  Once it is, Dhruv's rig becomes the worked example.

## The check
- `check.mode`: `listen-notes` (pitch + timing), `listen-onsets` (timing only),
  `listen-tuning` (cents), or `self-check`.
- `passCriteria` holds numbers the app can test against. All thresholds are **draft values to be
  tuned in the audio spike**.
- `onPass` and `onMiss` are honest, specific copy. A miss says what to change, never just "try
  again".
- `selfCheckAlternative` is required on every lesson: instructions, yes/no questions and a pass
  rule. This is the no-mic path, and it counts the same for progress.

## Accessibility
- Everything the learner looks at while playing (tab, fretboard, chord box, count, tempo) is
  readable from **1.5 m**: large type, a high-contrast playhead, one exercise on screen at a time.
- Right/wrong states always have a non-colour cue (icon, word or shape).
- Steps are short enough for a hands-free voice read-out. Audio cues have text equivalents.
- Left-handed learners get mirrored diagrams (an onboarding flag), so lessons don't need a second
  version.

## The 5-minute "no time today" variant: `noTimeVariant`
- `minutes: 5`. Steps: tune (1 min) → the lesson's core drill at a slower tempo (3 min) → one
  check or self-check pass (1 min).
- `keepsStreak: true`, `advancesMap: false`. The full lesson waits for the next session.
- Available on every lesson, review days included.

## Authoring checklist
- [ ] One new skill. The struggle is named in `whatsNormal`.
- [ ] Section minutes add up to `durationMinutes` (15–25). Playing is at least 70%.
- [ ] Review block points at a real earlier lesson (from day 2).
- [ ] At least one rig callout tied to the skill.
- [ ] Check has numbers and a self-check alternative.
- [ ] Exercises are original or public-domain. Real songs are flagged `unlicensed-dev-only`.
- [ ] `status: draft`.
