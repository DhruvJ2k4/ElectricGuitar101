# Design review 1: Dhruv's feedback on wireframes + design v2

Date: 2026-12-19 · Status: questions out to Dhruv (batch D1), changes queued.

## North star for every screen (from Dhruv)
1. **Looks first.** Premium, energetic, specific to each niche. No placeholder-grade guitars, avatars or badges.
2. **No information overload.** One main thing per screen, one main number. No text under everything.
3. **A dopamine hit on every visit.** Something small and new on each page, lesson and week, without
   turning into a feature maze.
4. **Ask before big moves.** MCQ batches before design decisions; no long solo runs.

## What changes (agreed, no question needed)
| # | Area | Change |
|---|---|---|
| 1 | Onboarding | Full art direction: themed backgrounds and motion per step, not low-fi |
| 2 | Guitar pick | Visual picker: real-looking body shapes; the avatar preview updates live; pickups and selector shown on the guitar, in beginner words ("bright/single-coil" vs "thick/humbucker") |
| 3 | Amp pick | Visual cards with an amp image for each type. **Model-name field removed** |
| 4 | Listening setup | Shorter, with one line on why we listen |
| 5 | Account | Sign in with Google / Apple. No email-and-password form |
| 6 | Level | Ask beginner / intermediate / advanced in onboarding; allow jumping ahead. Lesson 1 = hands on guitar; lesson 2 adds a little theory |
| 8 | Journey | Duolingo-*inspired* structure (not copied): phases → chapters → lessons, **song milestones as keystones**, a test-out to open later chapters |
| 9 | 5-min lesson | Becomes **side quests** beside the journey: short, rotating, picked for the learner, keeps the streak |
| 11 | Milestones | Famous songs people look forward to, each rated on a difficulty scale; lyrics later (licensing) |
| 13 | Rig | Info buttons and a guided tour explaining each part |
| 18 | Songs | Each song can be a **mini-course** with prerequisites, so learners can jump straight to a song they love |
| 19–20 | Today | Radically simpler: one lesson, one number (24 min), one button. Drop section-by-section timings |
| 21 | Playlist page | Familiar streaming-app layout (cover art, play-all, track list) in each world's skin |
| 22 | Lesson player | One thin progress bar; everything fits on one screen; step instructions become a stepper, not a scrolling list |
| 24 | Rig | Smooth knob rotation, a pickup selector that visibly changes the sound and highlights the active pickup; real guitar art (placeholders for now) |
| 14 | Badges | Basic → premium tiers, variety across genres, hundreds over time (planned later) |

## Later (logged)
Tuner graphics plan (23), the /design intro (16), lyrics feature (11), badge catalogue (14).

## Design-skill repos (skimmed lightly)
| Repo | What it is | How we'd use it |
|---|---|---|
| taste-skill | Agent skill: picks layout and copy, checks the result in a browser | ui-craftsman's direction skill for every new screen |
| web-design-guidelines (Vercel) | Rules-based UI review (file:line) | reviewer's audit, next to unslop |
| ui-ux-pro-max | Searchable style, palette and font library + guidance | Picking tokens per genre world |
| extract-design-system | Pulls tokens (colours, type, spacing) from a public site | Measuring reference apps for familiarity (e.g. streaming playlist layouts). Reference only, never copying brand |
| Astryx (Meta) | A full React + StyleX design system | **Not adopting:** it would replace our Tailwind/shadcn base. Reference for component patterns only |

## Batch D1 answers (Dhruv, 2026-12-19)
- Art: **cinematic photo-real**. Dhruv generates it on a free-tier tool from `docs/brand/art-prompts.md`.
- Journey: **phases → chapters → lessons**, each chapter ends in a song, test-out opens any chapter.
- Onboarding: ask level, then a **60-second "play me this" placement check**.
- Sign-in: **try lesson 1 first**, then Google/Apple to save progress.
- Dopamine: wants them, but **not all at once** (too much fries users). Claude's pick for the MVP:
  - small **lesson-end reveal** (one per session, never more than one celebration per session)
  - rotating **side quests** (replace the 5-minute lesson)
  - **pick badges** in 5 material tiers (celluloid → wood → stone → metal → glowing tube)
  - a **cinematic song-unlock moment** (the only "big" celebration)
  - Later, if beta data supports it: weekly gig recap with clips, avatar gear unlocks, tone unlocks.

## Design v3 pass (2026-12-19, ui-craftsman)
Built from the north star and the D1 answers. Concept preview only, sample data throughout.
- **Today:** greeting, one lesson hero (title, 24 min, Start) over the learner's guitar, a side-quest chip,
  streak as one 7-segment meter, tools folded to three icons (metronome works in place).
- **Onboarding** (`/design/onboarding`): welcome (playable strings) → level → 60-second placement demo
  (skip for beginners) → guitar picker with a live backlit avatar and pickups/switch explained on the
  guitar → amp picker (4 drawn amps, no model field) → listen setup → first tuning with a turnable peg →
  goal and days → add to home screen → lesson 1. Sign-in (Apple/Google only) appears after lesson 1.
- **Journey** (`/design/journey`): phases → chapters → lesson nodes on a winding string, a song keystone
  per chapter, "Test out" on future chapters (no locks), side-quests rail (right on laptop, scroller on phone).
- **Lesson:** one thin progress bar, fits 1440×900; tips one at a time; self-check one question at a
  time; rig settings and "what's normal" in a side sheet. Lesson end: one pick reveal (the session's only
  celebration), then "Save your progress" when `?first=1`.
- **Pick badges:** SVG picks in 5 materials; demo at `/design/picks`.
- **Playlist:** streaming layout (cover, title, Start, track rows); a row opens a song-course sheet
  (prerequisites + 3–5 parts). Unlicensed candidates say so and have no parts.
- **Rig:** info buttons, a 6-step tour, spring-eased continuous knobs, pickup selector lights the active
  pickups and re-voices the sound (single vs humbucker, in-between "quack").
- **Art slots:** `app/design/_theme/art.ts` maps every prompt in `docs/brand/art-prompts.md` to
  `public/art/<section>/<file>.webp`; missing files fall back to the drawings.

Open for Dhruv: avatar outfits shown (street hoodie only for now), whether the placement check should
place across phases, and which side quests rotate first.

## Batch D2 answers (Dhruv, 2026-12-19)
- Badges are **guitar picks** (5 material tiers). Avatar is a **moody backlit silhouette**.
- Journey map is a **tour route, city to city**: each chapter's city matches its song and vibe (e.g. Delhi, New York).
  Venues grow with phases (Bedroom → Garage → Club → Stage → Arena, per the journey plan).
- The pick reveal shows **only when something new is earned**, so there's something to work towards.

## Design v4 pass (2026-12-19, ui-craftsman), applying D2
- **Journey = tour route** (`/design/journey`): 13 city stops on a dark route map, one row per venue on laptop
  (Bedroom → Garage → Club → Stage, rows grow; Arena teased at the end of the road), one zig-zag column on phone.
  The travelled road glows in the guitar's colour and draws on load (static under reduced motion); the current
  city pulses. Tapping a city opens a sheet: chapter, song (+ licence note), lesson dots, one main action
  (Continue / Play again / Test out, with "Start from lesson 1" for ahead chapters, no locks). Side quests:
  right rail at ≥1280 px, scroller below. Demo: the select at the bottom, or `?ch=7&open=8`.
- **Cities are drafts** (`city` + `vibe` in `app/design/_data/journey.ts`, TODO pending the song-picks thread).
  Drawn night scenes until art lands in `public/art/cities/<slug>.webp` (prompts: art-prompts.md section 8).
- **Lesson end:** pick reveal only when something new is earned (`?earned=1`); otherwise a quiet "Lesson N done"
  (playing minutes, XP at 10/min, up next, the next pick to work towards, Next). `?end=1` opens it directly.

## Design v5 pass (2026-12-19, ui-craftsman), founder feedback round 3
- **Sound rules** (`app/design/_lib/audio.ts`): only instrument interactions make musical sound (strings, guitar and
  pickup choice, amp knobs and choice, metronome, tuner in-tune chime). Buttons, cards, nav, journey stops, side quests
  and playlist rows are silent; choices and toggles get one shared, very soft `uiTick()`. Picking a guitar (onboarding
  and Rig) plays one Karplus-Strong **E5 downstroke** in that guitar's voice through the rig chain (`strum()`, level
  balanced per string). The pick reveal plays one open E major strum instead of notes plus a chime.
- **One metronome everywhere** (`_components/metronome.tsx`): a lacquered pyramid pendulum with a brass rod, a weight
  that slides with tempo, and four beat lights (beat 1 in the guitar accent, larger). Same object as a button icon on
  Today, compact in the lesson transport, full size on the onboarding rhythm step (tap to start, 80 BPM). The old
  free-swinging, silent pendulum in the rhythm backdrop is gone.
- **Sync**: clicks are scheduled ahead on the AudioContext clock (`BeatClock`); visuals read `audibleNow()` (output
  timestamp, so output latency is accounted for) in requestAnimationFrame and look up the scheduled beat. The rod hits
  full swing on the click. Each visual beat is logged to `window.__egMetro`. Measured in headless Chrome on the
  production build: max drift 1.4 ms (Today), 4.3 ms (onboarding), 5.4 ms (lesson) with an uncapped frame rate; with
  the frame cap the drift is always under one frame interval (no accumulation). The lesson screen dropped its backdrop
  blur, which had halved the frame rate under the moving playhead.
- **Onboarding**: the "Play me this" placement step is removed (placement lives in journey test-outs). Level and
  listen steps advance on tap (arrows only move the selection; Enter/Space/tap advance). Guitar and amp keep tap to
  select + hear, then Continue. The last step offers "Start lesson 1" and "Not now, take me home" (to Today).
- **Lesson player, hands-free** (on by default): each playing step runs for its planned passes on the click, then the
  next step counts itself in on the beat (Ready, 3, 2, 1 with a ring) and starts. Step countdown ring on the play
  button with time left (check: pass n of 4). Tap anywhere on the stage, Space or Enter to pause; tips turn over every
  4 bars. Hands-free off = the step loops until Next. The check asks one big Yes / Not yet once its passes are done;
  Not yet drops to 50% and offers Play it again. Close (X) exits to Today at any time. Demo: `?fast=1` (two passes per
  step), `?step=N`.
- **Practice log removed** from the design UI: an optional one-line **Quick note** (collapsed, saved in localStorage
  per lesson) sits in the lesson footer and on the lesson end (quiet end and pick reveal). The content schema keeps
  its log section; the player skips it.
- **Two-route tour map**: `_data/journey.ts` now carries a Western and a Hindi stop per chapter from the song-picks
  Summary table (Ch 6–7 Hindi share the Western stop, shown as "shared stop" with a line in the sheet). Route toggle
  (Western / Hindi) on the journey header; map scenes crossfade, labels, sheet song/city/vibe and test-out song
  follow the route. `?route=hindi` deep-links. Draft-cities TODO removed. Art slots: 24 `cities/<slug>` (13 Western +
  11 Hindi); `docs/brand/art-prompts.md` section 8 rewritten (night/dusk, photo-real, no text, logos or copied
  artwork). The rhythm onboarding prompt no longer shows a metronome.
- **Living backgrounds**: every onboarding scene now sits in a tinted room gradient with a floor bounce and slow haze
  drift (no beat-like pulses), plus its own light source; the guitar picker's avatar stage, Today's hero and the Rig
  guitar stage get gradient light, drifting haze (`.dz-haze`) and grain (`.dz-grain-local`). All motion stops under
  reduced motion.
- **Fallback guitar fixes** (`_components/guitar-svg.tsx`): controls, selectors and pickguards moved to the treble
  side (they were mirrored against the strings); S/T/superstrat outlines flipped so the long horn is on the bass side;
  strings now fan out to line up with the pole pieces; neck tapers 32 → 50 units; tuner posts sit inside the
  headstock with strings running to them; frets render (a zero-width line can't carry a bounding-box gradient). The
  onboarding tuner needle was invisible for the same family of reason (SVG transform origin) and is fixed.

Open for Dhruv: is 80 BPM right for the onboarding metronome; should hands-free also auto-start the first exercise
after the warm-up without the "In tune, start" tap; real step lengths (8 minutes of one exercise is long without a
break: split into rounds?).

## Design v6 pass (2026-12-20, ui-craftsman): photo guitars, amps and picks
- **Guitar photos are the main visual** on the onboarding guitar step (cards + explainer) and the Rig hero
  (`_components/guitar-photo.tsx`). Overlays come from `PHOTO_MAP` (pixel coordinates measured on each 1935×1080 photo):
  active pickups glow and get an outline, the selector shows its position (blade dots / toggle lever), and pickups,
  switch and knobs are tap targets (tap a pickup = switch to it alone; switch = next position; knobs = on Rig focus the
  real Volume/Tone knob, on onboarding open inline Volume/Tone knobs that re-voice the strum). The drawn SVG stays as
  the fallback when a photo is missing.
- **Black backdrops:** `scripts/art-cutout.py` writes `guitars/<file>-cut.webp` with alpha (border flood fill + soft
  luminance ramp; closing on the sunburst body); screens prefer it (`Art prefer=`). Other black-backdrop art uses a CSS
  luminance knockout filter (`eg-knockout`, works inside transformed parents, unlike mix-blend-mode). Amps get an oval
  feather; pick photos are zoomed to fill the badge and knocked out (tiers 4–5 stay drawn). You page earned badges now
  use the photo picks.
- **Amp photos** on the onboarding amp cards and as the Rig amp hero above the knob panel (practice amp).
- **Superstrat is now HH, 3-way** (the art prompt and photo both show two humbuckers; data said HSH, 5-way).

## Design v7 pass (2026-12-20, ui-craftsman): founder decisions on tempo, ready screen, rounds
- **Onboarding metronome at 60 BPM** (`ONBOARDING_BPM` in `onboarding/steps.tsx`; `Metronome` default is now 60 too). The
  weight on the pendulum slides to the 60 position by itself. No other onboarding tempo references existed.
- **Lesson ready screen** (`lesson/lesson-ready.tsx`): every lesson opens here and nothing starts by itself except a
  ~12 s "watch it first" demo of today's new-skill part (one count-in bar, then once through at lesson tempo through the
  existing pluck synth), with the playhead on the tab and the fretting finger on a nut-to-fret-5 neck at 12-TET
  spacing. Skip demo / Watch again (one button, so focus stays), part outline with minutes on laptop, and a big
  "I've got my guitar, start". Audio autoplays only when the page already has user activation (arriving from Today
  or the journey); a cold load plays the picture silently and offers "Play with sound". `?step=N`, `?end=1` or
  `?ready=0` skip the ready screen. The keyboard shortcuts are off on this screen.
- **Hands-free from that tap on, including the warm-up**: the tune-up is now a timed step (its planned 3 minutes;
  10 s with `?fast=1`) with "Tuned, start now", Pause/Resume (also Space) and tips that turn over by themselves; at
  0:00 the review counts itself in. Hands-free off keeps the old "In tune, start" button.
- **Rounds**: playing steps of 6+ minutes (today only the 8-minute new skill) split into rounds of about 2 minutes
  (at most 4), derived in the player; content can override with the new optional `rounds` field in
  `content/schema/lesson.schema.json` (integer 1-6). All five lessons still validate (Draft 2020-12). Between rounds
  a 12 s breather (5 s with `?fast=1`) shows a countdown ring, one hand-care line and "Start round N now"; then the
  next round counts itself in. Pause during a breather parks the next round. Round dots sit on the part line (filled =
  done, ringed = now or next, outline = to come); the transport shows `R2 · 1:43`. The top bar is still the only
  overall progress. Rounds apply hands-free only (hands-free off loops the step).
- Checked: typegen, tsc, eslint, production build, 5 lessons against the schema; Playwright at 375x812 and 1440x900
  (ready screen with demo playing, breather, timed warm-up, onboarding metronome running at 60), tab order on the
  ready screen matches visual order, focus moves to the step heading after start, reduced-motion cold load (discrete
  playhead, silent demo with "Play with sound"), warm-up pause and auto-advance; no console errors. Screens in
  `/tmp/v7-shots/`.
- Not checked: real-device audio autoplay on iOS Safari; demo audio/visual drift (the demo uses the same `BeatClock`
  + `audibleNow()` path as the player, not separately measured); screen-reader pass; the `/unslop-anything` skill run
  (manual review against the chart only).
- Open for Dhruv: breather lines are UI copy in the player (move to `content/` if he wants them curated per lesson);
  the onboarding rhythm backdrop photo still shows a metronome behind the drawn one.
