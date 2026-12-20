# Lesson player + tuner, hi-fi design (W12, design v8)

Date: 2026-12-20 · Status: built on the design preview, waiting for Dhruv's review · Branch: `feat/lesson-player-tuner`
Builds on: design v7 (`feat/design-v2`: ready screen, hands-free, rounds, 60 BPM). Feeds W5 (production player) and W14 (tuner).

## Batch W12-1 (asked 2026-12-20, ★ = built while waiting)
| # | Question | ★ built |
|---|---|---|
| 1 | Playing screen layout | A: stage view, big tab scrolling past a fixed playhead, fretboard strip, one floating control bar |
| 2 | Listening feedback while playing | A: each note marked on the tab (tick = clean, ring + word = early/late/fret?, dashed = missed), score at round end |
| 3 | Tuning inside a lesson | A: tune in the warm-up, headstock with the peg to turn lit, string found automatically, moves on when all 6 are in tune |
| 4 | Tuner look | A: headstock + needle with one number; strobe is an "advanced" switch |
| 5 | Song mode with the band | A: stage shifts into the song's genre world, drums + bass, one band volume |
| 6 | Background while playing | B: calm moving light while you play, energy (a light sweep) at round ends and when the band lands |

Dhruv's answers go here when they arrive; anything he changes is a follow-up on this branch.

## What changed

### Playing stage (`_components/stage-tab.tsx`)
- Notes scroll right to left past a fixed, lit playhead (teleprompter). The eye never travels; numbers are ~50 px on a
  laptop and ~36 px on a phone, readable from 1.5 m. Pick strokes above, finger under each note.
- Fretboard strip under the tab at real 12-TET spacing: the note under the playhead is a filled dot with the finger
  number, the next note a dashed ring. Hidden on screens under 760 px tall and in song mode.
- Reduced motion: the strip steps one beat at a time instead of gliding.
- One surface: the stage is the only panel; the transport is one floating bar inside it; tips sit below as plain text.

### Listening marks (`_lib/listen.ts`, `_lib/pitch.ts`)
- Listen button in the transport asks for the mic (all on device, nothing recorded). Pick attacks (onset, W1 rule) and
  pitch (MPM, copied from the W1 lab) are matched to each click: within 60 ms = clean, else early/late; pitch more than
  70 cents off = "fret?"; no attack within 180 ms = missed. Heard time includes output latency.
- Guide notes rest while the mic listens (they would be heard and judged).
- Round score as one number ("14 / 16 clean") on the breather; the header shows the live count.
- No mic or blocked mic: listening stays off and says so; the self-check (Yes / Not yet) is unchanged. Demo marks only
  with `?listen=demo`, so the preview never shows invented results by accident.

### Tuner (`_components/headstock-tuner.tsx`, `tuner/tuner-screen.tsx`)
- The learner's headstock: 6-in-line (S, T, superstrat) or 3+3 (LP). The peg to turn glows, gets a curved arrow, and
  the status line says Tighten / Loosen / In tune (never colour only). Tuned strings get a tick on the peg and chip.
- Needle with ♭ / ♯ ends and one number (cents). Strobe = "advanced" switch on the Tuner screen.
- Three sources: mic (auto string detection, hold 0.7 s within 4 cents to tick), demo (simulated turning, labelled),
  and **Tune by ear** (no-mic path: reference note + "Sounds the same").
- Same component in the lesson warm-up: when all six are in tune, the review counts itself in (hands-free).

### Song mode (`_data/song-run.ts`, `_lib/band.ts`)
- The apply step plays with the band by default; the stage takes the song's world (Arena canvas, dimmed for reading).
- Run strip: sections (Intro, Riff, Break · stop, Outro), the one playing lit, its cue line, "Up next: the band stops".
  The break cuts the stage lights and the band; landing after it fires the one light sweep.
- Band = synthesised kick/snare/hats + picked bass following the part, per-section layers; one Band volume.
- The sample run has the same shape as `arrangement.run` in `content/songs/<id>.json` (W4, PR #6). W5 reads the real
  run, layers, cues and `bigMoments` from there.

## Not done / next
- Ready screen still shows the v7 static tab demo; switch it to the stage tab in W5.
- Real band stems per song (W4) replace the synth.
- Judging thresholds need Dhruv's rig test (W1 gate) before they're trusted; production moves listening to an
  AudioWorklet (W14).
- Not profiled on a phone: song world canvas + scrolling tab frame rate. Not checked: iOS Safari mic/audio, screen reader.

## Demo links (preview)
- `/design/lesson?ready=0` warm-up with the headstock tuner
- `/design/lesson?ready=0&step=3&listen=demo` stage with listening marks (`&fast=1` for short rounds and the breather)
- `/design/lesson?ready=0&step=4&listen=demo` song mode with the band
- `/design/tuner` tuner (needle / strobe, Use my mic, Tune by ear)
