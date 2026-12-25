<p><img src=".github/readme/banner.svg" width="100%" alt="ElectricGuitar101, with a moving guitar string drawn out of the app's own pitch code"></p>

I'm building an electric guitar teacher that listens. You play into your phone or laptop, and it marks each note: clean, early, late, wrong fret, or missed. The sound never leaves your device.

[Try it](#try-this-first) &nbsp; [How it hears a note](#how-it-hears-a-note) &nbsp; [How often it's right](#how-often-its-right) &nbsp; [What's missing](#what-it-cant-do-yet)

**December 2026: early build.** The tuner and the first lessons work. Nobody has learned guitar with it yet.

<p><img src=".github/readme/tuner.jpg" width="100%" alt="The tuner screen. It has heard an A string that is 13 cents flat and says: Tighten a little"></p>

<p><sub>The real tuner, hearing a test tone I made slightly flat.</sub></p>

## Try this first

You need Node 22 and, ideally, a guitar. A voice works for the tuner too.

```bash
git clone https://github.com/DhruvJ2k4/electricguitar101.git
cd electricguitar101
npm install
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

I scored the detectors on 180 solo recordings of real guitarists from [GuitarSet](https://zenodo.org/records/3371780), about 253,000 moments where exactly one string is ringing. `pitchy` is a well-known open source library, given the same 29 ms of sound.

| | Right note, plugged in | Right note, room mic | Usual error, plugged in |
|---|---|---|---|
| **My McLeod** (used in the app) | 96.2% | 93.0% | 0.6 cents |
| My YIN | 95.5% | 92.0% | 0.9 cents |
| pitchy | 95.7% | 91.7% | 0.6 cents |

A cent is a hundredth of the step between two frets. The raw results are in [`docs/audio`](docs/audio), and [`scripts/audio-eval`](scripts/audio-eval) shows how to run the same test yourself.

<details>
<summary>What a lesson looks like</summary>
<br>
<p><img src=".github/readme/lesson.jpg" width="100%" alt="A lesson screen from the app"></p>
</details>

## What it can't do yet

- The numbers above come from recordings. I haven't tested it on many phones, amps and rooms yet.
- The listening code started as a lab test, and it still says so at the top of the file.
- It marks one note at a time. Chords are still an experiment in the lab.
- There are seven lessons, and they are drafts.
- The app isn't hosted anywhere yet, so you have to run it yourself.

## Working on it

```bash
npm test          # 374 tests
npm run typecheck
npm run build
```

Built with Next.js, React, TypeScript and the browser's own audio tools. [`docs/plans`](docs/plans) has the plan, and [`docs/design-toolkit.md`](docs/design-toolkit.md) explains the look.

There's no licence file yet, so please ask before you reuse any of it.

---

More by dhruv: [ASL live words](https://github.com/DhruvJ2k4/ASL_liveWordsRecognition_webSockets) reads signs from a webcam, and [KnowledgeGraph-RAG](https://github.com/DhruvJ2k4/KnowledgeGraph-RAG) answers questions about your PDFs.
