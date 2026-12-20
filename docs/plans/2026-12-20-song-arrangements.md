# W4 · Bedroom song arrangements

Status: draft, 2026-12-20. Branch `feat/song-arrangements` (PR #6), stacked on `feat/content-schemas` (PR #5).

## Goal
Make the first week sound like a record after two or three skills. Dhruv's ask: Ch 1-2 short, simple, and a
"100x-looking result" before the paywall. The learner plays one string; the band, the tone preset and the song
form do the rest.

## What's in the branch
- Arrangements live in the W2 song files, `content/songs/<id>.json`, field `arrangement`, with
  `arrangementStatus: "draft"`. Parts carry tab notes (lesson note shape); each part's `section` is the song piece
  (`piece-1`...) its lesson builds.
- `content/schema/song.schema.json` gains optional arrangement fields: `key`, `transposeSemitones`, `confidence`,
  `sourceNote`, `band` (what our backing plays), `run` (the song-day run with band layers; `form` = its parts
  repeated) and `bigMoments`. The song's `tonePreset` is tuned per song.
- Three new song files for the free Library riffs, listed in `content/access/access.json` `free.librarySongs`.
- `content/songs/arrangements.test.ts`: every part stays inside the skills its lesson has taught (strings, frets,
  slides; in Ch 1 frets above 5 only by slide), the run matches the form, no gaps shorter than an eighth, and each
  song-day run lasts 40 s to 2 min at Slow. `content/content.test.ts` already checks bars and form ids.

## The 9 songs

| Song | Use | Arranged as | Learner plays | Confidence |
|---|---|---|---|---|
| Seven Nation Army | Ch 1 | A minor, low E | 5-5-8-5-3-1-0, 8 as a slide | high |
| Another One Bites the Dust | Ch 1 | E minor, low E (bass line) | 0s, 3 and 5, slide into the A | medium |
| Dhoom Machale hook | Ch 1 | low E, frets 0-7 | lyric rhythm, slide on the last DHOOM | **placeholder** |
| Come As You Are | Ch 2 | E minor, standard tuning | 0-0-1-2 + open A | medium |
| Peter Gunn | Ch 2 | E, low E then A | 0-0-2-0-3-0-5-4; fret 5 becomes open A | high |
| Pehla Nasha melody | Ch 2 | F major, low E and A, frets 0-5 | phrase shapes only | **placeholder** |
| Smoke on the Water (one string) | Free Library | E minor, low E | 0 3 5, 0 3 6 5, 0 3 5 3 0 | high |
| Saadda Haq intro (one string) | Free Library | G minor, low E | G (3) to F (1) chug, slide home | medium |
| Iron Man (one string) | Free Library | E minor, low E | 0 3 3 5 5, slide to 8-7-8-7, back down | high |

Each part steps up with the lessons. Example, Seven Nation Army: day 1 plays the pulse with frets 5, 3 and 0
only; day 2 adds fret 1 and the second ending; day 3 adds the slide to 8; day 4 plays the whole riff with the band.

## How a one-string part sounds big
1. **Band under the learner's notes.** Bass doubles the riff an octave down; a second guitar adds power chords
   (or a fourth below, for Smoke on the Water) under the same notes. One string turns into a wall.
2. **Song-mode tone.** Each song has its own amp preset (pickup, gain, EQ, reverb) on the learner's own rig.
   Lessons stay clean; songs get crunch.
3. **The record's build.** Riff alone, then drums, then everyone: a break or a stop, then the band lands.
   At most three "big moments" per song, written in the file.
4. **Short.** 40 s to 2 min at Slow, so the first finish happens fast.
5. **Hear yourself.** Song day plays back the best take mixed with the band (already in the lessons).

The backing is our own, rendered on device from `band` + `form`. Never the recording.

## Needs Dhruv
- **Ear check, Ch 1-2 (you, per decision).** Three songs are placeholders: Dhoom Machale and Pehla Nasha (no
  reliable tab found, pitches must be set by ear), and the rhythm of the Saadda Haq intro. The others need a
  quick listen against the record.
- Licensing stays yours at launch; every file is `unlicensed-dev-only`.

## Next
- Fill the placeholders after the ear check (a 2-minute voice memo humming the hooks is enough).
- Lesson player (W5) reads `parts`, `form` and `tone`; tuner and backing engine render `band`.
- Ch 3-5 arrangements once those lessons exist.
