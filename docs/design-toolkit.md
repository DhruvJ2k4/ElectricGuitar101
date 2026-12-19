# Design toolkit

What each library is for and when to pick it. Default to the simplest tool that does the job.
**Rule: one hero effect per screen at most.** Don't stack effects from several libraries on one screen.

| Tool | Use it for | Pick it when | Don't use it for |
|---|---|---|---|
| **shadcn/ui** | Base primitives: buttons, dialogs, sheets, tabs, forms, toasts, menus, sliders | Anything a standard accessible control covers. Always the first stop. | Signature instrument visuals |
| **Motion** (motion.dev) | All animation and gestures: page and lesson-step transitions, the journey map (paths, node unlocks, camera moves), drag/swipe, knob drag, layout animation | Something moves, enters, leaves or reacts to a gesture | Replacing CSS for trivial hover states |
| **Kokonut UI** (`@kokonutui`) | Richer interactive pieces beyond shadcn: animated lists, fancier inputs, reward moments | A screen needs one standout interactive element that shadcn lacks | Several Kokonut effects on one screen; shipping its demo styling |
| **Bklit UI** (`@bklit`) | Animated charts on progress and practice-stats screens: minutes played, streak history, accuracy over time | Showing the learner's real data over time | Decorative or fake numbers |
| **Inline SVG (custom)** | Fretboard, amp panel and knobs, tab/notation, tuner needle, metronome | The instrument itself. Built in-house for accurate 12-TET geometry, real knob behaviour and sound on interaction | Generic UI chrome |

Notes:
- Every registry component gets restyled to our tokens before it ships.
- Tabs: alphaTab vs. our own SVG renderer is an open decision in the plan.
- Respect `prefers-reduced-motion`: Motion animations need a reduced variant.

## Outside tools (not app dependencies)
- **Manus** (manus.im): Dhruv uses it himself for mood boards, visual explorations and deep
  research. Its outputs come into `docs/brand/` (visual references) and `docs/research/`
  (research references) and are treated as references to verify, not as sources of truth.
  It is never a dependency of the app.
- Connectors available to Claude sessions: Figma (handoff), Mobbin (reference flows),
  Canva, Vercel (previews), Notion (research log).
