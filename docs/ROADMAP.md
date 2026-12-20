# Roadmap

Status: living document · last updated 2026-12-19 · owner: Dhruv (decisions), Claude (upkeep)

One page that answers: where is each area, what is waiting on Dhruv, which gates are left, and what
can run in parallel next. Every thread that pushes a branch or finishes a plan updates the
**Area status** row it touched and adds a line to the **Push log** at the bottom.

## Where we are in one paragraph

Phase 0 (planning). The brainstorm, product brief, curriculum map, journey plan, song picks, badge
catalogue and design v3 prototype are all drafted and pushed as `feat/*` branches. Gates 1 and 2
have Dhruv's answers in; gate 3 (UX + brand) is mid-way; gate 4 (the audio/listening spike) has not
started. No production app code yet, by rule, until Dhruv approves the plan (the W1 throwaway lab page is approved as an exception). The best next move is
to run the audio spike, Chapter 1–5 content and the business studies in parallel while gate 3 closes.

## Gates

| # | Gate | State | What closes it |
|---|---|---|---|
| 1 | Brainstorm | **Passed** (batches 1–2) | – |
| 2 | Brief + curriculum + game design | **Answers in** (J1, S1, B1, D1, D2) | Dhruv reads `docs/product-brief.md` (still marked draft) and says "approved" |
| 3 | UX + brand | **In progress** | Design v3 review signed off; brand name picked (`docs/brand/name-check.md`); art pack far enough for the MVP screens |
| 4 | Audio spike | **Not started** | Workstream W1 below: tuner + single-note + onset detection measured on Dhruv's own rig, latency under 50 ms, go/no-go written up |
| – | Plan approval | Waiting on gates 2–4 | Dhruv approves; production code (W5 onwards) can start |

## Area status

| Area | State | Lives in | Next step | Waiting on |
|---|---|---|---|---|
| Product brief | Draft, MVP = Chapters 1–5 (days 1–33) | `docs/product-brief.md` | Formal approval | Dhruv |
| Brainstorm | Done | `docs/plans/2026-12-19-brainstorm.md` | – | – |
| Curriculum map | Aligned to journey: Bedroom/Garage/Club/Stage, 13 chapters | `docs/curriculum/map.md` | Lesson authoring (W3) | – |
| Journey + rewards | Decided (J1); curated 4 rewards at launch | `docs/plans/2026-12-19-journey-and-rewards.md`, `docs/game-design.md` | Feed into lesson player design | – |
| Song picks | S1 decided; 2–3 options per chapter; Hindi gaps Ch 6–7 | `docs/curriculum/song-picks.md` | Ear check every pick; arrangements (W4) | Dhruv's ear check |
| Lessons (content) | 5 drafts: L0-01, L0-02, L1-01..03 | `content/lessons/` | ~25 more for Ch 1–5 (W3) | – |
| Badges | 40 draft badges, schema + test | `content/badges/`, `docs/plans/2026-12-19-badge-catalogue.md` | Dhruv's read-through | Dhruv |
| Design prototype | v3 (Today, onboarding, tour journey, pick reveal, playlists, rig tour) | `app/design/`, `docs/plans/2026-12-19-design-review.md` | Lesson player + tuner hi-fi; unslop pass | Dhruv's review |
| Wireframes / UX flows | Done (low-fi) | `app/wireframes/`, `docs/ux/sitemap-and-flows.md` | Superseded by design v3 where they differ | – |
| Art | 14 of ~75 images (worlds 5/5, onboarding 7/7, 1 guitar, textures) | `public/art/`, `docs/brand/art-status.md` | **Daily run at 05:35 IST, ~10 images/day on free Figma credits** (already scheduled) | Credits; Dhruv flags any image he dislikes |
| Brand name | Parked; placeholder "XYZ" in copy until Dhruv decides | `docs/brand/name-check.md` | Dhruv gathers inspiration | Dhruv |
| Rig reference | Template only, blank | `docs/gear.md`, `docs/gear-photos/` | Dhruv fills in his guitar + amp | Dhruv |
| Research | Competitor claims are unverified hypotheses | (no `docs/research/` yet) | W10 | – |
| Pricing (W11) | v3 (2026-12-20): Free / Basic ₹1,499/yr ($59.99) / Premium ₹2,499/yr ($79.99); yearly one-time, monthly auto-pay; first offer after a no-guitar taster or Lesson 1, hard paywall after Ch 2 (~day 8); 3 free Library songs | `docs/business/pricing-study.md`, `docs/plans/2026-12-20-pre-paywall-journey.md`, [private page](https://claude.ai/artifact/Ldg1TxMwkrKSSgrg3dkVzw) | All pricing questions answered (2026-12-20); build the showable MVP incl. taster and paywall, then Dhruv runs the survey | – |
| Audio | W1 spike started 2026-12-19 | `app/lab/` (planned) | Results doc + test page | – |
| Preview hosting | Private Vercel project, login required | electricguitar101-preview.vercel.app | Redeploy after consolidation | – |

## Open decisions (founder-only, or need Dhruv)

| # | Decision | Options | Claude's pick | Blocks |
|---|---|---|---|---|
| D-1 | Branch consolidation and `main` | **Decided 2026-12-19:** `main` from `feat/roadmap`, then small PRs, no stacking | Dhruv creates `main` (step in "Branches") | Every new branch |
| D-2 | Brand name | **Parked 2026-12-19:** placeholder "XYZ" while Dhruv looks for inspiration; shortlist stays in `name-check.md` | – | Gate 3, launch assets |
| D-3 | Apple sign-in | **Decided 2026-12-19:** Google only for beta, Apple before public launch | – | W7 |
| D-4 | Email reminder backup | Free-tier email service vs none at beta | Free tier (e.g. Resend) once a domain exists | W6 |
| D-5 | Analytics tool | PostHog free tier / Vercel Web Analytics / own Supabase events | Own events table in Supabase + Vercel Web Analytics; no third-party tracker at beta | W8 |
| D-6 | Tab renderer | alphaTab vs our own SVG | Decide inside W5 spike; lean own SVG for the 1.5 m readable look | Lesson player |
| D-7 | Who ear-checks song arrangements | Dhruv / a hired guitarist / beta testers | Dhruv for Ch 1–2, a paid check later | W4 |
| D-8 | AI art commercial terms | Check Canva and Figma terms before public use | Check at launch, not now | Public launch |
| D-9 | Song licensing | Deferred until release (Dhruv, batch 2) | Keep deferred; originals as fallback | Public launch |
| D-10 | Pricing | **Decided 2026-12-20:** 3 tiers (Free/Basic/Premium), Basic = ₹199/₹1,499, $9.99/$59.99; Premium = ₹299/₹2,499, $12.99/$79.99; founding discounts on Basic and Premium only; one-time passes, no auto-debit; paywall at end of Ch 2; survey after MVP. Open: 6 small questions in the pre-paywall plan §8 and pricing §8 | ★ picks in those docs | Paywall build, payment setup |

## Parallel workstreams Dhruv can assign next

Size: **S** = one thread, under a day · **M** = 1–3 days · **L** = a week or more.
"Can start now" means no gate blocks it. Production-code workstreams wait on plan approval.

### Can start now

| # | Workstream | Goal | Depends on | Size | What Dhruv sees |
|---|---|---|---|---|---|
| W1 | **Audio / pitch-detection spike** (gate 4) · *in progress* | Prove on-device listening works: tuner, single-note check, onset/timing check, latency under 50 ms, on a phone mic and an audio interface | Nothing (throwaway `app/lab/` page, not production) | L | A private preview page he plays into; a results doc with accuracy per string, latency numbers, YIN vs McLeod verdict, and go/no-go |
| W2 | **Content schemas** | JSON schemas for chapter, lesson, song, side quest and test-out, with tests, so content and app share one source | Journey plan (done) | S | `content/schema/*.json` + a short doc; tests passing |
| W3 | **Lesson authoring, Chapters 1–5** · *in progress (Ch 1 first)* | ~25 new draft lessons + 5 song days + side quests, all on the lesson template, `status: draft` | W2 helps; song picks (done) | L (one chapter per thread is M) | One review page per chapter (artifact) + `content/lessons/*.json`; he marks each `reviewed` |
| W4 | **Song arrangements Ch 1–5** | Beginner arrangements for each picked song + original fallbacks, with tempo tiers and Gain score | Song picks (done) | M | Tab sheets per song on a review page; ear-check list for him |
| W9 | **Beta recruit + Instagram launch plan** | 30–50 beta learners in India from his Instagram/Twitter; waitlist, posting calendar, interview script | Brand name helps but not required | M | Plan doc, 2 weeks of post drafts and a Reddit/Instagram ask he runs himself; nothing is posted by Claude |
| W10 | **Competitor verification** | Turn the brief's competitor table from hypotheses into sourced facts | Nothing | S | `docs/research/competitors.md` with sources |
| W11 | **Pricing study** · *v2 done 2026-12-20; survey after showable MVP* | India-first pricing options: competitor prices (INR/USD), purchasing-power view, free vs paid line, Van Westendorp survey draft for beta | W10 helps | M | `docs/business/pricing-study.md` with 2–3 priced options and the survey he can send |
| W12 | **Design: lesson player + tuner hi-fi** | Finish the two core screens in design v3, with unslop review | Design review (done) | M | Private preview links for both screens at 375 px and 1440 px |
| W13 | **Art** | Rest of the art pack | Free Figma credits | ongoing | Daily batch with a preview sheet (already running) |

### After plan approval (production code)

| # | Workstream | Goal | Depends on | Size | What Dhruv sees |
|---|---|---|---|---|---|
| W5 | **Lesson player + live components** | Playable lesson from JSON: tab, fretboard, metronome, self-check path | W2, W3 (Ch 1), W1 verdict, D-6 | L | Chapter 1 lesson 1 playable on preview |
| W14 | **Tuner (production)** | Always-one-tap tuner, mic or interface, from W1 | W1 go | M | Tuner on preview; latency logged |
| W6 | **PWA + reminders** | Installable app, offline lessons, Web Push, iPhone Add to Home Screen teaching, email backup | D-4 | M | Install on his phone, receive a test reminder |
| W7 | **Auth + progress sync** | Google sign-in after lesson 1, Supabase progress with RLS | D-3; Supabase project (free tier) | M | Sign in on preview; progress survives a device switch |
| W8 | **Analytics** | Event plan for the brief's metrics (activation, week-1 habit, week-4 retention, minutes played, song clears) | W7, D-5 | S plan / M build | Event list doc first, then a simple metrics view |
| W15 | **Journey map + rewards** | Tour map, XP, streak with freeze, reveal card, pick badges | W5, W7 | L | Map and rewards working on preview |

### First wave (approved 2026-12-19, threads started)

**Started:** W1, W3, W11. Original reasoning: start **W1 (audio spike)**, **W3 (Chapter 1 lessons)** and **W11 (pricing study, with W10 inside it)**
now. They do not touch the same files, they close gate 4 and feed gate 2, and the pricing study needs
the most calendar time because it ends in a survey. Add **W2** at the start of W3 and **W9** once the
brand name is picked.

## Branches

All work so far is on stacked `feat/*` branches off `feat/project-kit`. There is no `main` yet.

```
feat/project-kit
└─ feat/phase-0-planning
   └─ feat/scaffold-wireframes
      └─ design concept v2 + art prompts (commit b210f09, no branch name)
         ├─ feat/design-v2 ─ feat/art-pack
         └─ feat/journey-plan
            ├─ feat/curriculum-journey-align
            ├─ feat/song-picks ─ feat/lesson1-and-brief
            └─ feat/badge-catalogue
```

Every branch above is contained in, or merges cleanly into, `feat/art-pack` (checked 2026-12-19:
no conflicts). **`feat/roadmap` is that merge plus this file**, so it holds all Phase 0 work in one tree.

Consolidation (approved 2026-12-19; creating main is Dhruv's step):
1. Dhruv creates `main` from `feat/roadmap`: on GitHub open the branch dropdown → type `main` → "Create branch main from feat/roadmap", then Settings → General → Default branch → `main`.
2. From then on, every new thread branches from `main` and opens a small PR back into it. No more stacking.
3. The old `feat/*` branches stay as history; delete them once `main` exists and he's happy.
4. `feat/art-pack` keeps getting daily art pushes; until `main` exists, re-merge it into `feat/roadmap` when needed.

## Visibility rules (from Dhruv, approved 2026-12-19)

- Every PRD, plan or design change gets a file in `docs/plans/` **and** a private page Dhruv can read,
  linked in the thread reply.
- Every push is reported: branch and commits.
- This roadmap's status table and push log are updated by whichever thread changes the state.
- Questions come as MCQ batches of at most 6, with Claude's pick marked.

## Push log

| Date | Branch | What |
|---|---|---|
| 2026-12-19 | `feat/roadmap` | Merged curriculum-journey-align, song-picks, lesson1-and-brief, badge-catalogue into art-pack; added this roadmap |
| 2026-12-19 | `feat/roadmap` | Recorded Dhruv's decisions: main from feat/roadmap, first wave W1/W3/W11 started, audio spike as throwaway lab page, Google-only beta sign-in, brand name parked as "XYZ" |
| 2026-12-19 | `feat/pricing-study` | W11 pricing study draft (`docs/business/pricing-study.md`), D-10 added, W11 status updated |
| 2026-12-20 | `feat/pricing-study` | Pricing v2 (Free/Basic/Premium, founding prices, yearly-first paywall, one-time passes) and pre-paywall journey plan; D-10 decided |
| 2026-12-20 | `feat/pricing-study` | Pricing v3: monthly auto-pay, early first offer (no-guitar taster / after Lesson 1), placed-learner song walkthrough, Dhruv's answers recorded |
| 2026-12-20 | `feat/pricing-study` | Pricing decisions closed: closable first offer, 7-day refund on yearly, founding price on every paywall, intent-building between offer and wall |
