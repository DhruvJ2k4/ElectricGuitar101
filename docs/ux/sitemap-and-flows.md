# UX: sitemap and key flows

Status: draft · 2026-12-19 · Low-fi prototype: `/wireframes` (run `npm run dev`).
Feel brief (Dhruv): very modern, dark, a minimalist guitarist feel but not stark, dynamic and cool to
look at, with its own niche. Few features, each easy to find, plus badges and an avatar.

## Navigation model
Bottom tab bar on phones (4 tabs); left rail on laptops. **Today's lesson is always one tap away.**

| Tab | Purpose |
|---|---|
| **Journey** (home) | Today's lesson card, the map, the avatar, streak and daily goal |
| **Tuner** | Always-on tuner (mic or interface), plus a metronome toggle |
| **Rig** | "Your rig": interactive guitar and amp panel with per-lesson suggested settings |
| **You** | Avatar and badges, progress charts (minutes played), skill view, settings, reminders |

The lesson player is full-screen, outside the tabs: no distractions while hands are on the guitar.

## Sitemap
```
/                      Journey (home)
  /lesson/[id]         Lesson player (full screen): warm-up → review → new skill → apply → check → log
  /lesson/[id]/quick   5-minute "no time today" version
  /stage/[id]          Milestone song stage (Slow / Steady / Stage tiers)
/tuner                 Tuner + metronome
/rig                   Your rig (guitar controls + amp panel)
/you                   Profile: avatar, badges, streak history
  /you/progress        Minutes played, checks, stages (Bklit charts)
  /you/skills          Skill view by hand
  /you/settings        Daily goal, reminder time, rest day, audio input, reduced motion
/onboarding            First-run flow (below)
/install               Add to Home Screen guide (iPhone / Android)
```

## Flow 1: Onboarding (target under 4 min to first sound)
1. **Welcome:** one honest line ("15 minutes a day. Sore fingers are normal for two weeks. We'll show you real progress.") → Start.
2. **Your guitar:** pick a body shape (Strat-style / Tele-style / LP-style / SG / superstrat / other) →
   pickups (SSS / HSS / HH) → selector (3-way / 5-way). This sets the avatar's guitar.
3. **Your amp:** small practice amp / modelling amp / multi-effects into headphones / not sure. Optional: model name.
4. **How we'll listen:** phone or laptop mic near the amp, or a USB interface → mic permission →
   live input meter ("play any string"). Skip leads to the self-check mode.
5. **First tuning:** tuner screen, string by string, with sound and a non-colour cue (✓ shape + "in tune" text).
6. **Your rhythm:** daily goal 5 / 15 / 25 min, reminder time, rest day.
7. **Make it an app:** Add to Home Screen steps (iPhone push only works after this); otherwise an email-reminder opt-in.
8. **Lesson 1 starts** (L0-01). Onboarding is done when the first lesson's first playing step begins.

## Flow 2: Journey → lesson → back
Journey shows **Today: Lesson 7 · 22 min** [Start] and *Only 5 minutes?* → the lesson player.
Each section is one screen with a big visual (readable from 1.5 m), a timer, a metronome and Next. Check →
result (honest, specific; a "self-checked" vs "verified" label) → one-line log → back to the map, where the node fills in, XP counts up from playing minutes, and the streak ticks.

## Flow 3: Lesson player (laptop on a music stand)
Landscape layout: the visual (tab/fretboard) takes 70% of the width; controls sit on the right edge. Space bar = start/stop
the metronome, ←/→ = previous/next step. No hover-only actions.

## Flow 4: Tuner
Big note name, cents needle (±50), string selector (auto or manual), input level, measured latency
(dev only). In-tune state = needle centred + ✓ + "In tune" text + a soft tone.

## Flow 5: Your rig
Guitar view: tap the pickup selector, volume and tone knobs; each shows what it does with a sound demo.
Amp view: a generic amp face with Gain, Bass, Mid, Treble, Volume, Reverb knobs that turn like real knobs
(drag, scroll, arrow keys). "Lesson 12 suggests: Gain 3, Bass 5, Mid 6, Treble 5" with a "match my amp" checklist.
Once Dhruv's rig is in `docs/gear.md`, his amp's real layout is the first preset.

## Flow 6: Progress and badges
You tab: the avatar at the top (wearing their guitar and amp), badges in a grid (earned = full, locked = outline
with a one-line "how to earn" description), minutes played this week (chart), stages cleared, longest streak.

## Flow 7: Reminders and Add to Home Screen
- Settings → reminder time, quiet hours, channels (push / email).
- If push isn't available (iPhone not installed): a banner on the Journey screen, "Get reminders: add to Home Screen (30 sec)".

## Accessibility notes (all flows)
44 pt targets · visible focus · keyboard-complete lesson player · right/wrong always with an icon + text, not just colour ·
reduced motion swaps animations for fades · captions for any spoken audio.
