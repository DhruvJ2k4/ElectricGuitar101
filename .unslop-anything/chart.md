# Chart

Stack: Next.js 16 App Router, TypeScript strict, Tailwind v4, Motion, Web Audio
Platforms: web (installable PWA later), phone first at 375 px, laptop on a music stand at 1440 px
Visits: on

## Top tasks
1. Start today's lesson (Today, `/design/today`), or a side quest
2. Play along with the part in the lesson player (tab, click, speed trainer, A/B loop)
3. Tune up (Tuner), then match amp settings (Rig)

## Users and context
Self-taught beginner electric guitarists, guitar in hand, phone or laptop on a stand about 1.5 m away. Hands are busy: keyboard shortcuts and big targets matter.

## Brand
- Source: `docs/brand/concept-v2.md` ("Every genre is a world"). Working name only; brand name is Dhruv's call.
- Color: core near-black base `#09080B` with a living amp-glow background; UI accent is the learner's guitar finish (`app/design/_theme/guitars.ts`). Each genre world has its own palette (`app/design/_theme/worlds.ts`).
- Type: Bricolage Grotesque (headings, UI), JetBrains Mono (BPM, cents, frets, minutes). World display faces: Yatra One, Big Shoulders, Pirata One, DM Serif Display, Syne.
- Keep: the vibrating string signature; per-world display treatments; mono for musical numbers.
- Style: none

## Accepted
- gradient-text (`world-title.tsx`, Arena and Iron only): stage-lit and brushed-steel lettering are the world's display treatment from the brief, used on world titles only, never body text. Claude (ui-craftsman), 2026-12-19, pending Dhruv's review of concept v2.
- heavy-weight (`worlds.ts`, Arena): Big Shoulders at 900 is the Arena display face (setlist poster). Display only. Same date, pending review.
- glow-shadow, kept where the glow is the object: neon sign text (Bombay Fuzz), metronome beat LED, pedal LED and amp pilot light, the count-in number, the tab playhead. Decorative glows on buttons and controls were removed. Same date.
- status-dot (`library/[world]/page.tsx` licence marker, `rig-screen.tsx` LEDs): the licence dot is filled for ready and outlined for candidates and always sits next to its text label; rig dots are hardware LEDs. Same date.
- invented-stat (`journey-strip.tsx` stage tiers): "Slow 60%, Steady 80%" are the stage tier definitions from `docs/game-design.md`, not statistics. Same date.

- decorative-pulse: the ring on today's journey node (marks where you are, `motion-safe` only) and the slow amp-glow breathing and film grain of the living background (required by the brief, off under reduced motion). Same date.

- focus-removed (v3): only on `tabIndex={-1}` programmatic focus targets: onboarding step headings, the pick-reveal and save-progress headings, the coach-mark card (`design.css` rule for `h1/h2[tabindex="-1"]`). They are not controls; every interactive element keeps the visible focus ring. Claude (ui-craftsman), 2026-12-19, pending Dhruv's review.
- glow-shadow and status-dot (v3), where the glow is the object: amp pilot lights in the drawn onboarding scenes (`onboarding/backdrops.tsx`), the metronome beat light on Today's tool icons (`tool-icons.tsx`). Same date.
- decorative-pulse (v3): the ring on today's node in `/design/journey` (replaces the journey strip; same meaning, `motion-safe` only). Same date.

- v4 tour route (`journey/journey-screen.tsx`), Claude (ui-craftsman), 2026-12-19, pending Dhruv's review:
  - glow-shadow: the travelled road's glow is the object (the route lit up to where you are); the screen's one hero effect, static under reduced motion.
  - decorative-pulse: the ring on the current city (same meaning as the old today node), off under reduced motion.
  - status-dot: the route's start marker (a map marker, aria-hidden) and the outlined licence dot that always sits beside its text.
- focus-removed (v4): the `LessonComplete` heading (`tabIndex={-1}` programmatic focus target), same rule as the pick-reveal heading.

- v5 (founder round 3), Claude (ui-craftsman), 2026-12-19, pending Dhruv's review:
  - clickable-div (`lesson/lesson-player.tsx`, the stage section): tap anywhere on the stage to play or pause, so a learner holding a guitar has a big target. Not the only path: the Play button, Space and Enter do the same, and controls inside the stage keep their own handlers.
  - glow-shadow and status-dot (`onboarding/backdrops.tsx`): amp pilot lights, the lit string and the open stage door in the drawn scenes. The glow is the light source itself; decorative, `aria-hidden`.
  - placeholder-label (`_components/quick-note.tsx`): false positive. The input has a real `<label htmlFor>` (visually hidden) plus the button that opens it; the placeholder is an example only.
  - focus-removed: same `tabIndex={-1}` heading targets as before (onboarding steps, lesson end, pick reveal).

## Off limits
- `/wireframes`: low-fi structure reference, kept as is.

- v8 lesson player + tuner (W12), Claude, 2026-12-20, pending Dhruv's review:
  - decorative-pulse (`_components/headstock-tuner.tsx`): the glow on the peg to turn marks the one thing to do; `motion-safe` only, and the arrow plus the Tighten/Loosen line carry the same meaning without it.
  - clickable-div and focus-removed in `lesson/lesson-player.tsx`: same stage tap target and `tabIndex={-1}` step heading as v5.
  - Song mode's world canvas behind the stage is that screen's one hero effect; the run strip and playhead carry no extra glow.
