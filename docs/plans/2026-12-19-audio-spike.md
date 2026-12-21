---
status: draft
workstream: W1 (gate 4)
branch: feat/audio-spike
---

# W1 audio spike: can the browser hear an electric guitar?

**Short answer so far: yes, and now checked on real guitar recordings (see the 2026-12-20 update). Still to do: Dhruv's own rig.** Detection hits the targets
on synthetic guitar, including high gain with 50 Hz hum, and the whole chain works in a real
browser with a fake mic. The go/no-go needs Dhruv to play into the lab page on his own guitar,
amp, phone and (if he has one) audio interface. That takes about 15 minutes.

- Test page: `/lab` on the private preview (login required).
- Code: `app/lab/` (throwaway, not production), worklet in `public/lab/capture-worklet.js`.
- Offline numbers: `docs/audio/w1-bench.json`. Re-run: `BENCH=1 npx vitest run app/lab/_dsp/bench.test.ts`.

## Update 2026-12-20 (2): Dhruv's first rig report, and tuner mode

**His report** (Android phone mic, call processing off as requested, beginner check after tuning
with GuitarTuna): 3 of 6 strings within 5 ¢ (A2 −1.6, G3 +0.4, E4 +2.0); 3 outside (E2 −12.5,
D3 −10.4, B3 +7.5). The needle "jumped left and right". Phone CPU: 2.6 ms per 5.3 ms chunk
(about 10× slower than the server benchmark). Delivery 4.4 ms, paint 12 ms, browser-reported
input delay 40 ms: about 60 ms pick-to-screen on this phone, over the 50 ms target.

**What was wrong on our side**
1. The needle showed an 80 ms median of 29 ms readings: too twitchy for a tuner. Good tuners
   listen longer and damp the display.
2. The beginner check measured from 80 ms after the pluck, inside the sharp spike every string
   has right after a hard pluck (big swings stretch the string; pitch falls as it rings,
   see CCRMA, "Tension modulation").
3. Each tab ran YIN and McLeod side by side, which costs a phone twice the CPU.

**What may not be our side.** All three disagreements are 7 to 13 ¢. GuitarTuna without
"Pro accuracy" shows coarse 1–10 ¢ steps ([Yousician support](https://support.yousician.com/hc/en-us/articles/360014361998-Settings-tab));
Pro accuracy is ±1 ¢. A string 10 ¢ off can look tuned in the normal mode. Two of the three
read flat, which the pluck spike can't cause (it reads sharp). We can't tell which tuner was
right from this report alone, so the lab now has a self-test that removes the guitar from the question.

**Changes (lab v2)**
- **Tuner mode** (`app/lab/_dsp/tuner.ts`): 85 ms window, new reading every 20 ms, first 250 ms
  after a pluck skipped, clarity ≥ 0.9, a jump of more than 40 ¢ only counts if 4 readings in a row
  agree, median of the last 9 readings then light smoothing, critically damped needle
  (no overshoot), in-tune zone ±3 ¢ entered after 0.3 s and left past ±5 ¢, last reading held when
  the string fades. Only runs while a tuner-type tab is open.
- **Beginner check** now uses tuner mode and 1 s of settled readings; says "close" for 5–12 ¢;
  asks for GuitarTuna Pro accuracy or a clip-on.
- **Self-test tab** (new first tab): the phone plays six notes at exact pitches through its own
  speaker and listens; same clock, so a working tuner must read each within ±1.5 ¢. If this passes and the
  guitar check doesn't, the gap is in the guitar or the other tuner.
- YIN now runs only when the Notes tab asks for it, halving per-chunk CPU.

**Measured**
- Synthetic phone-like plucks (15 ¢ sharp attack settling over 150 ms, weak fundamental, hum,
  hiss), all six strings at 0, −12 and +8 ¢: settles within 1.5 ¢ of the truth, reading spread under 2 ¢,
  in-tune only when truly within 3 ¢ (`tuner.test.ts`).
- Headless browser, fake mic playing that file with A2 at −12 ¢ and B3 at +8 ¢: beginner check read
  −11.7 and +8.3, the other four within ±0.4 ¢; the tuner held −12/−13 steadily instead of jumping.
- Real recordings (GuitarSet mic, 112 sustained single notes): the reading's spread over each note
  fell from 7.9 ¢ to 5.1 ¢, so the needle is about 35% steadier, before the needle damping, which steadies
  it further on screen. Cost: the reading follows a drifting note a little later, so its median offset from the note's average
  rose from 1.2 to 2.0 ¢. These are pros' notes with vibrato; an open string is steadier
  (`docs/audio/w1-tuner-steadiness.json`).

**Next from Dhruv:** run Self-test, then the Beginner check with GuitarTuna Pro accuracy on (or a
clip-on left on the headstock), and paste the report.

## Update 2026-12-20: checked on real guitars, plus a beginner test

Dhruv's point: the first lab assumed the tester can already play, and synthetic sounds may hide
problems. Two changes answer that.

**1. Real recordings instead of synthetic ones.** We ran the code on GuitarSet (CC BY 4.0):
180 solo takes by real players, with the true pitch of every string labelled from a six-channel
pickup. That gives 253,000 moments where one string is sounding, each recorded two ways: the
guitar's pickup and a microphone in the room. We scored the same moments with two open-source
references: pitchy (the McLeod library behind many free web tuners) and librosa's pYIN (the
standard research method, with a window three times longer than ours).

| Detector | Pickup: right note | Pickup: within ±10 ¢ | Mic: right note | Mic: within ±10 ¢ |
|---|---|---|---|---|
| **Ours, McLeod (default)** | **96.2%** | **90.4%** | **93.0%** | **83.0%** |
| Ours, YIN | 95.5% | 87.5% | 92.0% | 79.7% |
| pitchy, same 29 ms window | 95.7% | 90.2% | 91.7% | 82.2% |
| pitchy, 46 ms window | 95.6% | 89.4% | 91.6% | 82.3% |
| librosa pYIN, 93 ms window* | 95.5% | 86.4% | 93.4% | 81.8% |

\*librosa was run on a 24-take subset (it is slow); on those same 24 takes ours scored 96.2% / 90.7%
(pickup) and 93.3% / 84.7% (mic). Raw numbers: `docs/audio/w1-real-guitar.json`,
`docs/audio/w1-real-guitar-vs-librosa.json`. How to re-run: `scripts/audio-eval/README.md`.

What it means:
- **Our tuner is as good as the open-source ones people already trust, and a little better on the mic.**
  No wrong turn hiding in the code.
- The ~4–7% misses are mostly experienced players' fast solo playing: bends, slides, hammer-ons and
  note changes inside our 29 ms window. One open string ringing for a beginner is far easier.
- The mic is the weak link, as expected: low E on the mic was within ±10 ¢ only 75% of the time
  (91% on the pickup). Room sound and a quiet low string are the cause. An audio interface or
  amp-to-phone cable helps most; this matches the plan to offer one.
- The +2 ¢ we saw on synthetic "stiff strings" did not show up on real guitars: median error when
  right was 0.6 ¢ on the pickup and 2.4 ¢ on the mic.

**Caveat:** GuitarSet is an acoustic guitar (with a pickup), not an electric through an amp. Clean
electric is close to the pickup signal. Distorted electric on real recordings is still untested:
the Fraunhofer IDMT-SMT-Guitar set has electric guitars, but its licence is non-commercial
(CC BY-NC-ND), so using it is Dhruv's call. The beginner test below covers his own rig either way.

**2. Beginner check (new first tab in the lab).** No playing skill needed, about 3 minutes:
tune with the tuner you already use (clip-on or an app like GuitarTuna), close it, then pluck each
open string. The lab should read every string as in tune; any string it doesn't is a real
disagreement with a trusted tuner. Only a fresh pluck counts (not the previous string still
ringing), the first ~80 ms of the attack is ignored, and it needs half a second of steady ringing.
Checked in a headless browser with a fake mic: 6 of 6 strings agreed.

**On reverse-engineering other tuners:** we did not decompile any app. Commercial tuners' licences
forbid it, it is a legal risk for a paid product, and the methods they use (YIN, McLeod and
relatives) are published. Comparing against open-source tuners on labelled real recordings, plus
the learner's own tuner as the referee, answers the real question: does ours agree with them?

## What was built

| Piece | How | Why this way |
|---|---|---|
| Capture | `getUserMedia` with echo cancel, noise suppression and auto gain **off**, AudioWorklet posting 256-sample chunks (5.3 ms at 48 kHz) | Phone-call processing gates sustain and pumps level; it breaks guitar detection. The page shows whether the browser honoured the request. |
| Pitch | YIN and McLeod (MPM) side by side on a 2:1 decimated copy (24 kHz), window = 2 periods of 70 Hz = 28.6 ms, new estimate every 5.3 ms | Low E needs two cycles; decimating cuts CPU ~4x with no loss below 1.4 kHz. Both run so we can compare on the real rig. |
| Onsets (pick attacks) | Energy of the first difference in 128-sample hops, 9 dB rise over the last 20 ms, above the calibrated noise floor | Pick attacks are broadband; sustain and hum are not. Runs at full rate so timing feedback isn't held back by the pitch window. |
| Power chords | Goertzel energy at each candidate root's partials (root ×1–4, fifth ×1.5 and ×4.5), plus a check that the fifth's own fundamental is there | Pitch trackers report root + fifth as the octave below the root. This also catches a muted fifth string, which is the common beginner fault. |
| Noise | 2 s silence check: noise floor, 50/60 Hz hum, sets the gate | India is 50 Hz mains; cheap cables and laptop chargers hum. |
| Latency | Loopback test (speaker click → mic), plus measured delivery, CPU and paint time | Browsers' own input-latency numbers are often missing or wrong. |
| Timing | Metronome clicks (or a silent light), each pick attack scored early/late against the beat after subtracting the measured input delay | This is the core of rhythm feedback. |
| Report | One-tap copy of every number (no audio) to paste into the thread | All processing stays on the device, per the audio rules. |

## Offline results (synthetic guitar, not a real one)

Synthetic signal: additive partials with string stiffness, pick-noise burst, amp distortion
(tanh), 50 Hz hum + harmonics and hiss. Strings E2–E4, frets 0/3/5/7/12, 80–600 ms after the pick.

**Tuner accuracy, median error / % of readings within ±10 cents / wrong-note readings**

| Condition | YIN | MPM |
|---|---|---|
| Clean, ideal string | 0.0 ¢ / 100% / 0% | 0.0 ¢ / 100% / 0% |
| Clean, real string stiffness | +2.4 ¢ / 100% / 0% | +2.3 ¢ / 100% / 0% |
| Crunch + light hum | +2.4 ¢ / 99–100% / 0% | +2.3 ¢ / 99–100% / 0% |
| High gain + loud hum | +2.2 ¢ / 97.5–99.8% / 0% | +2.1 ¢ / 97.5–100% / 0% |

The +2 ¢ with "real string stiffness" is physics, not a bug: stiff strings have slightly sharp
overtones, and any period-based tuner reads them. Commercial tuners do too. Checking against a
trusted clip-on tuner is step 2 on the lab page.

**Time to name a new note (audio time from the pick attack)**

| String | YIN | MPM |
|---|---|---|
| Low E (E2) | 26 ms | 20 ms |
| A, D, G, B | 20–31 ms | 10–15 ms |
| High E (E4) | 20 ms | 4 ms |

**Pick-attack timing**: 16 notes at 90 bpm and fast 8ths at 160 bpm, clean and high gain.
Every attack found within 2.3 ms; high gain gave 1 extra detection at 90 bpm and 1 miss at 160 bpm
(out of 64 notes in total).

**Power chords** (E5 to E5 an octave up, 13 roots): right root 100% clean, crunch and high gain;
muted fifth caught 100%. A single low note is no longer mistaken for the power chord an octave up
(a single E2 has exactly an E3 power chord's overtones; the check now looks for the bass below).

**CPU**: 0.28 ms per 5.3 ms chunk on this server (p95 0.32 ms), about 5% of the budget. A budget phone
may be 3–5x slower: still well inside.

## End-to-end check in a real browser

Headless Chromium with a fake mic playing a synthetic guitar file (44.1 kHz, so the resampling path
was tested too):

- Processing requests honoured (all three off). Noise floor and 50 Hz hum measured.
- Tuner named all six open strings, +1 ¢, MPM and YIN within 0.5 ¢ of each other, wobble 0.3–3.4 ¢.
- Note check: right notes marked right, wrong notes marked wrong, median 29 ms to name.
- Power chords: the 4 G5 strums named G5.
- Latency (fake device, so hardware delay is fictional): delivery + detection 3.9 ms (p95 9 ms),
  CPU 0.2 ms per chunk, 11 ms to next paint. Pick attack → screen about 26 ms; note named → screen about 54 ms.
- No horizontal scroll at 375 px; works at 1440 px; keyboard reachable tabs and buttons.

## Latency budget (estimate until measured on Dhruv's devices)

| Part | Interface on laptop | Phone mic |
|---|---|---|
| Hardware input delay | 5–15 ms | 10–40 ms (Android varies most) |
| Chunk + delivery + detect | ~4–9 ms | ~5–12 ms |
| Paint | ~8–16 ms | ~8–16 ms |
| **Pick attack → screen** | **~20–40 ms** | **~25–70 ms** |
| + pitch window (name a note) | +10–30 ms | +10–30 ms |

The 50 ms target looks safe for "you played it" and for timing scores (hardware delay is subtracted,
so only its consistency matters). Naming a low-E note on a slow phone may land at 50–80 ms. For a
lesson that is fine (the learner looks up after the note), but it's the number to watch.

## Early verdicts (to confirm on the real rig)

1. **Detector: MPM (McLeod) as the default, keep YIN as a cross-check.** Same accuracy, 2–5x faster
   to name a note on every string except low E. Cheap enough to run both.
2. **Power chords: the Goertzel check works when we know the target** (which a lesson always does).
   Open-ended "what chord was that" is weaker: single notes above the root range can be misread,
   and the page says "not sure" when two roots score within 3 dB. Production should check against
   the lesson's target, not guess.
3. **Metronome bleed is real on phone speakers**: the mic hears the click. The page offers a silent
   visual beat; production should default to headphones/interface or the light, and later filter
   the known click times.
4. **Browser processing must be off.** iOS Safari and some Android browsers may ignore the request;
   the page shows it. If they do, results degrade and we need to know before promising mic feedback.

## What Dhruv needs to do (about 15 minutes)

Start with the **Beginner check** tab (3 minutes, open strings only). The steps below are optional extras for later, once he can fret notes. Open `/lab` on the preview, once on his phone near the amp and once with an interface if he has one:
1. Setup: pick the input, strum to set the level, mute the strings and tap "Measure silence".
2. Tuner: tune with a clip-on tuner first, then save a reading for each string.
3. Notes: play ~10 targets, a few wrong on purpose.
4. Power chords: E5, G5, A5, C5, then one with the fifth muted.
5. Latency: run the loopback test (speaker up, no headphones).
6. Timing: 32 beats at 80 bpm with headphones, once with the click off.
7. Report: copy and paste it into the thread with one line on the setup (phone or interface, amp, gain).

Go/no-go is written from those numbers.

## Not covered yet

- Full chords beyond power chords (open G, C, D, Em): next spike once single notes pass.
- Bends, slides, vibrato, palm-mute detection.
- Drop tunings below 70 Hz (raise `minFreq` range when we teach drop D: 73 Hz fits, drop C doesn't).
- Bluetooth headphones: 150–300 ms output delay; the timing check must warn about them.
