# Visit 2026-12-20: lesson player (stage, warm-up, song mode) + tuner (v8)

Verdict: much closer to a guitar product than a dashboard. The tab finally reads from across the room.

Score: tasks 4/5 · states 4/5 · look 4/5 · a11y 3.5/5 · performance not profiled

## Fixed in this visit
- Listening fell back to demo marks when the mic was blocked: that would show invented results. Now it stays off and says the mic is blocked; demo marks only with `?listen=demo`.
- "Listening" pill used a coloured status dot; now a mic icon.
- Song run strip had a glow on the current section, competing with the world canvas (one hero effect per screen). Removed.
- Headstock buttons were `role="button"` inside an SVG `role="img"`, unreachable by keyboard. Now pointer-only; the string chips are the accessible path (each plays its reference).
- Headstock strings were too light on the maple face. Darkened.
- Breather showed two numbers (countdown + score). With a score, the ring has no number.

## Open
- Stage tab is `aria-hidden`; screen readers get the step title, tips and the fretboard "Now: string 6, fret 2" label. A spoken next-note option is worth testing with a screen-reader user.
- Frame rate with the song world canvas + scrolling tab not profiled on a phone.
- Real mic judging thresholds (60 ms clean, 180 ms window, 70 cents) untested on Dhruv's rig.

## Not checked
Light mode (the app is dark-only by design), 200% zoom, iOS Safari audio, screen reader pass. Fresh-eyes sub-agent look skipped (no sub-agents unless asked).
