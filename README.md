<p><a href="https://dhruvj2k4.github.io/#open"><img src=".github/readme/banner.svg" width="100%" alt="ElectricGuitar101, with a moving guitar string drawn out of the app's own pitch code"></a></p>

# ElectricGuitar101

**Your A string is 13 cents flat. Which way do you turn the peg?**

I’m building a browser guitar teacher that listens through your phone or laptop. The tuner turns the pitch estimate into a direction. In a lesson, a separate detector checks when you played each note. Audio stays on your device.

**[Strum the source code](https://dhruvj2k4.github.io/#open)** · [Try the tuner](https://dhruvj2k4.github.io/work/guitar/) · [Run the app](#try-this-first) · [Compare the detectors](#how-often-its-right)

[![Interactive tuner showing the A string 13 cents flat, with the needle to the left of the target](.github/readme/peg.jpg)](https://dhruvj2k4.github.io/work/guitar/)

[Turn the simulated peg](https://dhruvj2k4.github.io/work/guitar/) to bring the A string to 110 Hz. You can also [match the waveform](https://dhruvj2k4.github.io/work/guitar/#slide) or [see the tuner in the app](.github/readme/tuner.jpg).

### What you hear in the illustration

Drag across the strings to play a chord or press farther up the neck to change the pitch. The page synthesizes each pluck and runs YIN on the samples. The characters that draw the strings come from the pitch detector. [See the renderer](https://github.com/DhruvJ2k4/DhruvJ2k4.github.io/blob/main/press/fret.js).

## Try this first

You need Node 22 and, ideally, a guitar. A voice works for the tuner too.

```bash
git clone https://github.com/DhruvJ2k4/ElectricGuitar101.git
cd ElectricGuitar101
npm ci
npm run dev
```

| Do this | You should see |
|---|---|
| Open `localhost:3000/tuner` and press **Use my mic** | A meter that stays still until it hears something |
| Pluck the thick E string | The letter E, how far off it is, and which peg to turn |
| Open `localhost:3000/lesson`, start it, and turn on listening | A tab that scrolls past and marks every note as you play it |
| Open `localhost:3000/lab` | Two pitch detectors running side by side on whatever you play |

It runs without any keys. Sign-in and saving across devices stay off until you add Supabase settings.

## How it hears a note

A plucked string repeats itself. An open A repeats 110 times a second. So the app takes 29 thousandths of a second of sound, slides a copy along it, and looks for the distance where the two line up. That distance is the note.

<p><img src=".github/readme/how.svg" width="100%" alt="A wave and its copy sliding over it. They line up 401 samples along, which is 110.0 hertz, the note A2"></p>

I wrote two detectors that use this idea, YIN (drawn above) and McLeod, then ran both on recordings of real players. McLeod was right more often, so the app listens with that one.

In a lesson it also has to know *when* you played. A separate detector hears the pick hit the string and compares it with the click. Within 60 ms counts as clean. More than 70 cents off the written note counts as the wrong fret.

| Read first | What's in it |
|---|---|
| [`app/lab/_dsp/pitch.ts`](app/lab/_dsp/pitch.ts) | Both pitch detectors, about 100 lines |
| [`app/lab/_dsp/onset.ts`](app/lab/_dsp/onset.ts) | Hears the moment a string is picked |
| [`lesson-player.tsx`](app/design/lesson/lesson-player.tsx) | Plays a lesson and marks what it hears (look for `judge`) |

## How often it's right

I scored the detectors on 180 solo recordings of real guitarists from [GuitarSet](https://zenodo.org/records/3371780), 252,991 eligible single-string frames per input. A frame counts as correct when the pitch estimate is within 50 cents of the reference. `pitchy` is a well-known open source library, given the same 29 ms of sound.

| | Pickup | Room mic | Usual error, plugged in |
|---|---|---|---|
| **McLeod** (used in the app) | 96.2% | 93.0% | 0.6 cents |
| YIN | 95.5% | 92.0% | 0.9 cents |
| pitchy | 95.7% | 91.7% | 0.6 cents |

A cent is a hundredth of the step between two frets. The percentages measure frame-level pitch agreement. The raw results are in [`docs/audio`](docs/audio), and [`scripts/audio-eval`](scripts/audio-eval) shows how to run the same test yourself.

<details>
<summary>What a lesson looks like</summary>
<br>
<p><img src=".github/readme/lesson.jpg" width="100%" alt="A lesson screen from the app"></p>
</details>

## The steadiness tradeoff

A needle can move too much even when the detector hears the right note. On **112 sustained mic notes**, tuner mode brought the median spread of the display down from 7.9 to 5.1 cents. Median error rose from 1.2 to 2.0 cents.

[See the measurements](docs/audio/w1-tuner-steadiness.json) and [the comparison code](app/lab/_dsp/tuner-real.test.ts). The next user question is which display helps beginners tune faster.

The current lesson player works one note at a time. The seven draft lessons and chord experiments are available in the local build. The portfolio link opens the pitch experiment.

## Working on it

```bash
npm test
npm run typecheck
npm run build
```

Built with Next.js, React, TypeScript and the browser's own audio tools. [`docs/plans`](docs/plans) has the plan, and [`docs/design-toolkit.md`](docs/design-toolkit.md) explains the look.

Please ask before reusing this code.
