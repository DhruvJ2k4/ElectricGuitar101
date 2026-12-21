# ElectricGuitar101 (working name)

Installable web app (PWA) that teaches a complete beginner to play **electric guitar**, from
"just unboxed it" to real songs, through realistic daily lessons in a game-like journey:
progress map, XP, streaks, boss songs, phone reminders. It listens through the mic or an audio
interface and gives honest, specific feedback. Global audience, self-taught learners. Paywall later.

Why: Fender has said ~90% of new guitarists quit within a year, mostly over time and slow
progress. Our job is to keep people playing. Every decision should serve that.

**Status:** Phase 1 (build). Gate 2 approved and production code is a go (Dhruv, 2026-12-21):
lesson player + showable MVP first. Gates 3 (UX + brand) and 4 (audio) close in parallel.
New sessions start by reading the newest file in `docs/plans/`.

## Principles (priority order)
1. **Realistic teaching.** No "learn in 7 days". Sore fingertips, buzzing, slow chord changes and
   plateaus are normal: say so, plan for them, show progress that's real.
2. **Hands on the guitar.** Lessons 15–25 min, at least 70% playing. Visuals readable from 1.5 m.
3. **Electric-specific.** Amp, gain, EQ, pickups, palm muting, noise control, on the learner's own rig.
4. **Interactive, not a whiteboard.** Fretboards, amps, tabs and metronomes are live, playable,
   audible components. Crafted and premium, never AI slop.
5. **Dhruv is the human element.** He decides curriculum, voice, brand, pricing. Never invent user
   quotes, stats or testimonials. When real user input is needed, write him the interview
   question or Reddit post and he runs it.

## Stack
- Next.js (App Router) + TypeScript strict + Tailwind v4 + shadcn/ui as the base layer
- Motion (motion.dev) for all animation and gestures
- Kokonut UI (`@kokonutui` registry) and Bklit UI (`@bklit` registry, animated charts) as extra sources
- Audio: Web Audio API + AudioWorklet, on-device pitch detection (YIN/McLeod), Tone.js playback
- Tabs: our own SVG renderer (decided 2026-12-20, `docs/ROADMAP.md` D-6)
- Supabase (auth, progress, RLS); Vercel hosting
- PWA: service worker + Web Push. iPhone push works only after Add to Home Screen, so onboarding
  teaches it; email reminders are the backup
- Vitest + Playwright, ESLint + Prettier
- See `docs/design-toolkit.md` for which UI library to pick when.

## Token rules (every session)
- Start of every session (cloud containers start empty): `uv tool install graphifyy` if
  `graphify` is missing, then `graphify update .` (local, no LLM, a few seconds; `.graphifyignore`
  keeps third-party skills out). `graphify-out/` is git-ignored, so rebuild it, don't commit it.
- Then answer "where is / what calls / how does X connect" with `graphify def|callers|outline`
  (cheapest) or `graphify query|path|explain` before any Read or Grep. Read a file only to change it.
  Re-run `graphify update .` after a big merge or refactor.
- Send broad searches to the `scout` agent; only its conclusion returns to the main context.
- Plans live in `docs/plans/YYYY-MM-DD-<topic>.md`. New sessions start by reading the plan.
- Never paste lockfiles, build output, big files or audio buffers into chat.
- Suggest `/clear` after a finished task and `/compact` before a big new phase.

## Model routing
| Work | Agent | Model / effort |
|---|---|---|
| Planning, architecture, tradeoffs | main session | Opus / high |
| Code lookups | scout | Haiku / low |
| Web and market research | researcher | Sonnet / medium |
| Curriculum and lessons | curriculum-designer | Opus / high |
| UI build and polish | ui-craftsman | Opus / high |
| Audio, DSP, latency | audio-engineer | Opus / xhigh |
| Fresh-eyes review before merge | reviewer (never the author) | Sonnet / high |
| Routine edits, roadmap and status upkeep | main session | switch to Sonnet / medium |
| Rare hard calls, only when Dhruv says go (budget $5–10) | any agent, model override `fable` | Fable / high |

Fable candidates, in order: (1) audio go/no-go from Dhruv's real rig report (detector choice,
false-note risk, latency); (2) one architecture review of the production plan before code starts.
Everything else stays on the table above.

## Design rules
- Run `/unslop-anything` (review, then treat) on every new screen; brand rules live in
  `.unslop-anything/chart.md`. Use the frontend-design skill for direction.
- Reuse shadcn, Kokonut or Bklit components and restyle them to our tokens. Never ship a registry
  component with its demo look. Don't stack effects from several libraries on one screen.
  One hero effect per screen at most.
- No purple gradients, no emoji as icons, no cards in cards, no fake stats, no "Unlock your potential".
- Accurate fretboard geometry (12-TET fret spacing), real knob behaviour, sound on every
  interaction that could make one.
- Mobile first, but lessons also work on a laptop on a music stand.
- WCAG 2.1 AA, 44pt touch targets, `prefers-reduced-motion` respected, a non-colour cue on every
  right/wrong state.

## Audio rules
- All processing on device. Never upload recordings without explicit opt-in.
- Log input-to-feedback latency; target under 50 ms.
- Always offer a no-mic self-check path.

## Content rules
- Curriculum is data in `content/` (JSON/MDX with a schema), never hard-coded in components.
- No copyrighted tabs, lyrics or recordings without a licence. Use original exercises, original
  boss songs and public-domain melodies.
- Every lesson follows `docs/curriculum/lesson-template.md` and stays `status: draft` until Dhruv
  marks it `reviewed`.
- Learner gear reference: `docs/gear.md` (Dhruv's rig) and photos in `docs/gear-photos/`.

## Definition of done
- Types and tests pass.
- Works at 375 px and 1440 px.
- Keyboard-navigable.
- Unslop review clean, or each finding waived in the chart.
- Plan file updated.

## Founder-only decisions (always ask Dhruv)
Brand name and identity · pricing and paywall · song licensing · anything that sends, publishes
or charges · adding paid services · pushing to `main`.

## Git rules
- `feat/<topic>` branches, conventional commits, small PRs.
- Never force-push. Claude may push `feat/*` branches but must tell Dhruv about every push
  (branch + commits). Pushing to `main` stays Dhruv's call.
- No Claude attribution anywhere: no `Co-Authored-By` trailers, no "Generated with Claude Code"
  lines in commits or PR descriptions. `.claude/settings.json` turns this off; keep it that way.
- Commits are authored as Dhruv (check `git config user.name` / `user.email` before committing).

## Agents
Defined in `.claude/agents/`: scout, researcher, curriculum-designer, ui-craftsman,
audio-engineer, reviewer. Route work per the table above.

## Working with Dhruv
- Ask questions in batches of at most 6, multiple choice where possible.
- Phase 0 check-in gates: after brainstorm; after brief + curriculum + game design; after UX + brand;
  after the audio spike.
- Outside tools he uses himself (e.g. Manus) feed `docs/brand/` and `docs/research/` as references.

## Repo map
- `app/design/` design prototype (genre worlds, onboarding, journey, lesson, tuner, rig); `app/wireframes/` low-fi
- `app/lab/` audio spike lab (pitch, onset, power-chord detection)
- `content/` lessons, chapters, badges and their JSON schemas + tests
- `docs/ROADMAP.md` what's running and what needs Dhruv (only the roadmap thread edits it)
- `docs/` plans, research, business, curriculum, library, brand, UX, gear
- `.claude/` settings, subagents and design skills
