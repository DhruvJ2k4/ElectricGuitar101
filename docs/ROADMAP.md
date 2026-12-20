# Roadmap

Last updated 2026-12-20 (12:20 IST) · Dhruv decides, the roadmap thread keeps this file up to date.

Read top to bottom: **what's running**, **what needs you**, **what's decided**, then the backlog.

## 1. What's running right now

| Work | Where it is | What you need to do | Branch |
|---|---|---|---|
| **Audio spike** (gate 4) | Real recordings: 93–96% right notes. Your first Beginner check (Android mic): 3 of 6 strings within 5 cents, jumpy needle (our smoothing, now fixed); other gaps may be GuitarTuna without Pro accuracy. Lab v2: steady tuner, Self-test tab, settled check, half the CPU. Phone latency about 60 ms, over the 50 ms target | **Run the Beginner check again on lab v2 and paste the report.** Distorted guitar still untested (your call) | `feat/tuner-steady` (PR #10) |
| **Content schemas** (W2) | Done: 7 schemas, 388 skills as data, side quests, test-outs, free/paywall access | – | merged (PR #5) |
| **Song arrangements** (W4) | Bedroom done: 6 Ch 1–2 songs + 3 free one-string riffs, band backing, tone presets | Ear check before your Ch 1–2 test; hum a voice memo for Dhoom Machale and Pehla Nasha; confirm the Saadda Haq rhythm | merged (PR #6) |
| **Lesson player and tuner design** (W12) | Drafted: scrolling stage tab, per-note listening marks, headstock tuner, song mode with a synth band | Review on the preview and answer batch W12-1 (6 questions) | `feat/lesson-player-tuner` (PR #7) |
| **Lesson player** (W5) | Starting in its own thread | Nothing yet | – |
| **Design prototype** | Round 3: photo guitars with hotspots, 60 BPM onboarding, lesson ready screen | Review on the preview | merged (PR #4) |
| **Art** | Daily run, about 10 images a day. **Placeholder** until your photos arrive | Share photos at the audits | `feat/art-pack` |
| **Skill library** (W16) | v1.1: lessons linked, gap pass done (122 skills in the 90-day journey), map changes proposed in `docs/library/journey-coverage.md` | Skim the review page; merge the PR | `feat/skill-library-links` |
| **Chapter 1–2 lessons** | Done | Read through | merged (PR #4) |
| **Pricing study** | Done | – | merged (PR #4) |
| **Competitor check** (W10) | Done, on `main` | Optional: screenshots of the Yousician and Fender Play first screen, paywall and Indian store price | merged |
| **Beta recruit + Instagram plan** (W9) | Drafted | Read it | merged (PR #4) |

## 2. What needs you (short list)

1. **Merge PR #7 and PR #10** (see section 6).
2. Approve gate 2: read `docs/plans/2026-12-20-gate-2-summary.md` and say "approved".
3. Run the Beginner check again on lab v2 and paste the report (unblocks gate 4).
4. Ear-check the Bedroom songs and send a hummed voice memo for Dhoom Machale and Pehla Nasha.
5. Review the lesson player and tuner design and answer batch W12-1.
6. Fill in your guitar and amp in `docs/gear.md`.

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
| – | Skill library (W16) | All recommended picks (2026-12-20): library as data, gap pass first, Indian style track, one teacher's whisper card per lesson, reading optional; Ch 8 3/4 fallback = count-in-three tip |

### Still open
| # | Decision | Waiting on |
|---|---|---|
| D-2 | Brand name | Dhruv, when ready |

## 4. Gates

| # | Gate | State |
|---|---|---|
| 1 | Brainstorm | Passed |
| 2 | Brief + curriculum + game design | All answers in; one-page summary in `docs/plans/2026-12-20-gate-2-summary.md`, needs Dhruv's "approved" |
| 3 | UX + brand | Design round 3 is live. The name is parked, and final art waits on Dhruv's photos |
| 4 | Audio spike | Real-recording accuracy 93–96%; lab v2 fixes the jumpy needle; waiting on Dhruv's second Beginner check. Phone latency ~60 ms vs 50 ms target |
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

Merged on 2026-12-20: PR #4 (wave 1: design, lessons, audio lab, pricing, skill library, beta plan),
PR #5 (content schemas), PR #6 (song arrangements), PR #8 (real-guitar tuner), PR #9 (roadmap).

| PR | Branch | Adds |
|---|---|---|
| #7 | `feat/lesson-player-tuner` | Lesson player + tuner hi-fi design |
| #10 | `feat/tuner-steady` | Lab v2: steady tuner, Self-test tab, settled Beginner check, half the CPU |
| #11 | `feat/roadmap-w1-v2` | This roadmap update |

`feat/art-pack` keeps getting daily art and comes in as its own small PR later.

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
| 2026-12-20 | `feat/merge-wave-1` | Merged 7 branches into one PR; gate 2 summary; brief aligned; graphify + Fable routing in CLAUDE.md |
| 2026-12-20 | `feat/content-schemas` | W2: d402ff5 schemas + data + tests, 4b24d3e merged wave-1, 32593a1 plan (PR #5) |
| 2026-12-20 | `feat/song-arrangements` | W4: 46abdfd, b797ac6 (merged content-schemas), 7c4f4a0 (PR #6) |
| 2026-12-20 | `feat/lesson-player-tuner` | W12: a5ad5e8 (merged main), ce57446 (PR #7) |
| 2026-12-20 | `feat/roadmap-w1-real` | W1 real-recording results, merged PRs #4–#6, new merge list |
| 2026-12-20 | `feat/roadmap-w1-v2` | W1 first beginner-check result, lab v2, latency note |
| 2026-12-20 | `feat/skill-library-links` | W16 v1.1: lesson links, journey gap pass, coverage script, decisions recorded |
