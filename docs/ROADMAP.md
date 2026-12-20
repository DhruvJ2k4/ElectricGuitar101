# Roadmap

Last updated 2026-12-20 (12:05 IST) · Dhruv decides, the roadmap thread keeps this file up to date.

Read top to bottom: **what's running**, **what needs you**, **what's decided**, then the backlog.

## 1. What's running right now

| Work | Where it is | What you need to do | Branch |
|---|---|---|---|
| **Audio spike** (gate 4) | Lab page is live and passed every test on synthetic guitar sounds. Tuner within about 2 cents; it takes about 26 ms from pick to screen | **Play into `/lab` for about 15 min and paste the report.** This is the only thing blocking gate 4 | `feat/audio-spike` |
| **Chapter 1–2 lessons** | Done. The Bedroom is about a week long: 5 lessons and 2 song days. Lesson 1 ends on your song played with the band | Read through when you have time | `feat/chapter-1-lessons` |
| **Pricing study** | Closed: Free / Basic ₹1,499/yr / Premium ₹2,499/yr, first offer after Lesson 1, hard paywall after Ch 2 | Nothing. The survey runs once the showable MVP exists | `feat/pricing-study` |
| **Skill library** | Draft v1: 388 skills in 15 domains, with 260 teacher's notes | Answer its 6 questions and skim it | `feat/skill-library` |
| **Design prototype** | Round 3: photo guitars with hotspots, 60 BPM onboarding, lesson ready screen | Review on the preview | `feat/design-v2` |
| **Art** | Daily run, about 10 images a day; 24 of about 75 done | Current AI art is a **placeholder**. You'll share real photos at the audits (see D-8) | `feat/art-pack` |
| **Competitor check** (W10) | Drafted: `docs/research/competitors.md`, PR #2 (clean) | Optional: send screenshots of the first screen, the paywall and the Indian store price for Yousician and Fender Play | `feat/competitor-scan` |
| **Beta recruit + Instagram plan** (W9) | Started 2026-12-20 | Nothing yet | – |

## 2. What needs you (short list)

1. Play into the audio lab and paste the report (unblocks gate 4).
2. Answer the skill library's 6 questions.
3. Fill in your guitar and amp in `docs/gear.md`. Photos are fine.
4. Approve the product brief (gate 2). It is still marked draft.

Nothing else is waiting on you.

## 3. Decisions

### Decided
| # | Decision | Answer (date) |
|---|---|---|
| D-1 | Branches | `main` created by Dhruv from `feat/roadmap` and set as the default (2026-12-20). New work branches from `main` and comes back as small PRs |
| D-2 | Brand name | **Parked.** Use the placeholder "XYZ" until Dhruv decides |
| D-3 | Sign-in | **Google only for beta.** Apple later, before public launch |
| D-4 | Email reminder backup | Free-tier email service, set up once a domain exists |
| D-5 | Analytics (Claude's call, delegated) | **Vercel Web Analytics** for page views (free on our Vercel project, and I can read it through the connected Vercel tools) + **our own `events` table in Supabase** for learning metrics: activation, practice days, minutes played, song clears. No third-party tracker. Recordings never leave the device |
| D-6 | Tab renderer (Claude's call, delegated) | **Our own SVG renderer.** Lessons show short tab snippets that must be huge (readable from 1.5 m), synced to our metronome and styled in our look. alphaTab is a heavy full-notation engine built for scores. We'll revisit it only if full-song notation is needed |
| D-7 | Song ear-check | Dhruv checks Chapters 1–2 himself; later he tests with other people |
| D-8 | Art | Today's AI art is placeholder. Final art will be **more realistic**: "a little constant, a little boring, with a bit of energy", based on photos and backgrounds Dhruv shares at the audits |
| D-9 | Song licensing | **Not a concern until launch.** Build lessons around the picked real songs and use them in the app for the beta with people close to Dhruv. Licensing is Dhruv's job at launch |
| D-10 | Pricing | Free / Basic ₹199/mo or ₹1,499/yr ($9.99 / $59.99) / Premium ₹299/mo or ₹2,499/yr ($12.99 / $79.99). Founding price on every paywall while seats last. 7-day full refund on yearly. First offer after Lesson 1, hard paywall after Ch 2 (`docs/business/pricing-study.md`) |
| – | Audio spike | May run before plan approval, as a throwaway lab page |
| – | First wave | W1, W3, W11 started 2026-12-19; W9, W10 started 2026-12-20 |

### Still open
| # | Decision | Waiting on |
|---|---|---|
| D-2 | Brand name | Dhruv, when ready |
| – | Skill library format and depth | Dhruv, in the skill library thread |

## 4. Gates

| # | Gate | State |
|---|---|---|
| 1 | Brainstorm | Passed |
| 2 | Brief + curriculum + game design | All answers in; needs Dhruv's "approved" on the brief |
| 3 | UX + brand | Design round 3 is live. The name is parked, and final art waits on Dhruv's photos |
| 4 | Audio spike | Lab done; waiting on Dhruv's rig test |
| – | Plan approval | After gates 2–4. Production code starts then |

## 5. Backlog (not started)

S = under a day · M = 1–3 days · L = a week or more.

| # | Workstream | Goal | Depends on | Size | What you'll see |
|---|---|---|---|---|---|
| W2 | Content schemas | One schema each for chapter, lesson, song, side quest and test-out | – (chapter schema exists) | S | Schema files, tests passing |
| W3b | Lessons Ch 3–5 | Garage phase lessons and song days | Ch 1–2 review | L | One review page per chapter |
| W4 | Song arrangements Ch 1–5 | Beginner tabs with tempo tiers | Song picks | M | Tab sheets + ear-check list for you |
| W12 | Lesson player + tuner hi-fi design | Finish the two core screens | Design round 3 | M | Preview links at 375 px and 1440 px |
| W5 | Lesson player (production) | Playable lesson from data: own SVG tab, fretboard, metronome, self-check | Plan approval, W1 go | L | Ch 1 lesson 1 playable |
| W14 | Tuner (production) | One-tap tuner from the lab code | W1 go | M | Tuner on preview |
| W6 | PWA + reminders | Install, offline, Web Push, iPhone Add to Home Screen, email backup | Plan approval, domain | M | Test reminder on your phone |
| W7 | Google sign-in + progress sync | Supabase auth and progress with RLS | Plan approval | M | Sign in on preview; progress follows you |
| W8 | Analytics | Events table + Vercel Web Analytics (D-5) | W7 | S–M | Event list, then a metrics view |
| W15 | Journey map + rewards | Tour map, XP, streak, reveal card, pick badges | W5, W7 | L | Map and rewards on preview |
| – | Showable MVP for the pricing survey | No-guitar taster, onboarding, Ch 1–2, 3 free songs, paywall that doesn't charge | W5, W7, W14 | L | A link you can show people |

## 6. Branches waiting to merge into `main`

`main` = all Phase 0 planning up to 2026-12-19 + this roadmap (PR #1 merged 2026-12-20). These branches are pushed but **not merged yet**.
Each one should come in as its own PR:

| Branch | What it adds |
|---|---|
| `feat/audio-spike` | Listening lab + results doc |
| `feat/chapter-1-lessons` | Ch 1–2 lessons, chapter files, content test |
| `feat/pricing-study` | Pricing study v3 |
| `feat/skill-library` | Skill library draft v1 |
| `feat/design-v2` (includes `feat/art-pack`) | Design round 3 + art drops |
| `feat/competitor-scan` | Competitor research doc (PR #2, clean) |

To keep merges clean, **only the roadmap thread edits this file** from now on. Other threads send it
their status. If a branch above conflicts on `docs/ROADMAP.md`, keep `main`'s version; this file
already includes their status.

## 7. Push log

| Date | Branch | What |
|---|---|---|
| 2026-12-19 | `feat/roadmap` | Merged every Phase 0 branch into one tree; first roadmap |
| 2026-12-19 | `feat/roadmap` | Recorded first-wave, main, sign-in and brand-name decisions |
| 2026-12-19 | `feat/audio-spike` | W1 listening lab and results doc |
| 2026-12-19–20 | `feat/chapter-1-lessons` | Ch 1–2 lessons, Bedroom shortened to about a week, Lesson 1 ends on the song hook |
| 2026-12-19–20 | `feat/pricing-study` | Pricing v1–v3 and closing decisions |
| 2026-12-20 | `feat/skill-library` | Skill library draft v1 |
| 2026-12-20 | `feat/art-pack`, `feat/design-v2` | Art drop 2 (guitars, amps, 3 badge picks); design round 3 |
| 2026-12-20 | `feat/roadmap-decisions` | Rewrote roadmap around "running / needs you / decided"; recorded D-4 to D-9 |
| 2026-12-20 | `feat/competitor-scan` | a87117f competitor doc; 7d94cf3 merged main (kept main's roadmap) |
| 2026-12-20 | `feat/roadmap-w10` | W10 status, branch list |
