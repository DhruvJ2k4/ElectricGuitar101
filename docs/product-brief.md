# Product brief: ElectricGuitar101 (working name)

Status: draft for Dhruv's review · 2026-12-19 · Sources: kickoff brief and the brainstorm
(`docs/plans/2026-12-19-brainstorm.md`). Competitor statements below are **hypotheses until the
researcher verifies them** in `docs/research/competitors.md`.

## Problem
Most people who start electric guitar stop within a year. Fender has said around 90% quit,
mostly because of limited time and slow progress (Fender's public statement; exact source to be
cited in the research pack). A beginner with a new electric meets four problems at once:
1. **Physical discomfort with no context:** sore fingertips, buzzing, slow changes. Nobody tells
   them this is normal or how long it lasts.
2. **The amp is a mystery:** too much gain, hum, the wrong pickup, and the guitar sounds bad for
   reasons that aren't about their playing.
3. **No feedback:** practising alone, they can't tell if they're improving.
4. **No time:** busy adults miss a few days and the habit collapses.

## Audience
- **Launch:** English-speaking beginners in India, roughly 18–35, who already own (or just bought)
  an electric guitar and an amp. This includes **returners**: people who played a little,
  usually acoustic, stopped, and are restarting on electric.
- **Then:** English-speaking beginners anywhere. The product is global; the marketing starts in India.
- **Not for now:** acoustic-only players, kids without a parent setting up, intermediate players
  wanting advanced technique.

## Positioning
"Electric guitar, daily, for real life. Fifteen minutes a day on your own guitar and amp, with
songs you actually want to play, Hindi rock included, and an honest coach that listens."
(Draft line. The brand voice is Dhruv's call.)

Lead wedge: **made for India + built for busy adults.** Proof points: coaching on the learner's
own rig, and specific listening feedback.

| Alternative | What we assume it does well | Gap we aim at (to verify) |
|---|---|---|
| Fender Play | Polished video lessons, big licensed song catalogue | Video-first, not much live feedback, not India-priced or Hindi-focused |
| Yousician | Listening feedback, game feel | Game-first scoring; less honest coaching on struggle and on the learner's own amp |
| Rocksmith+ | Real-guitar game with a huge catalogue | Heavy setup; aimed at play-along more than daily teaching |
| Simply Guitar | Very easy start, mostly acoustic/chords | Little electric-specific teaching (gain, muting, noise) |
| JustinGuitar | Excellent free pedagogy and trust | Not a listening app first; general rather than India-first |

## MVP scope: the first 30 days, done extremely well
1. Onboarding: pick your guitar type and amp, set a daily goal and reminder time, learn Add to
   Home Screen (iPhone), and do your first tuning with the app listening.
2. The tuner (mic or interface), always one tap away.
3. Lessons L0 to L2 (days 1–30), each 15–25 min with at least 70% playing, plus the 5-minute variant.
4. Listening checks for tuning, single notes and onsets; a self-check path everywhere.
5. Two milestone stages: the riff song (~day 10) and the power-chord song (~day 30).
6. The journey map, playing-only XP, a streak with a weekly freeze, a daily goal, a skill view,
   badges and a customisable guitarist avatar.
7. "Your rig" panel: an interactive model of a generic amp and guitar controls, with suggested
   settings per lesson.
8. Reminders through Web Push, with email as the backup.
9. Accounts and progress sync (Supabase); works offline once installed (PWA).

## Non-goals (MVP)
Acoustic track · days 31–90 content beyond a preview (the map shows them, locked) · social
features, leaderboards · teacher feedback · native apps · languages other than English · payments
and paywall · recognition of every chord shape (other chords use self-checks) · real-song
licensing (real songs are dev-only until Dhruv decides).

## Anti-goals (a failure even if it "works")
Fake progress (XP for opening the app), invented testimonials or stats, hype ("learn in 7 days"),
uploading recordings without opt-in, shame-based reminders.

## Metrics
| Metric | Definition | Why |
|---|---|---|
| Activation | Finished onboarding **and** tuned with the app **and** completed lesson 1, in the first session | First real playing moment |
| Week-1 habit | Practice days in days 1–7 (target to set after beta; 4 or more as the first guess) | Early predictor of staying |
| Week-4 retention | Practised at least once in days 22–28 | Whether the habit survived the sore-finger phase |
| Minutes actually played | Active playing minutes per learner per week (median) | Our real north star |
| Milestone clears | % of activated learners clearing the riff stage, then the power-chord stage | Song-based success |
| 30-day success | 12 or more practice days out of 30 + tunes alone + both stages cleared (verified or self-checked) | Brainstorm definition |
| Would-pay | Beta survey: Van Westendorp price questions + "how disappointed if gone" | Feeds the paywall decision |

Targets are set after the first 5–10 learner test, not invented now.

## Decided 2026-12-19
- A 5-minute day counts toward 12-of-30; full lessons are still recommended weekly, especially weekends.
- The full F barre chord comes after day 90.
- Clearing the Slow tier unlocks the next region.
- Hindi song candidates: Claude picks, Dhruv checks (see the curriculum map).
- The game layer adds badges and a customisable guitarist avatar, with a deliberately small feature set.
- Look and feel: modern, dark, minimalist guitarist feel (not stark), with its own niche.

## Open questions for Dhruv
1. Who checks real-song arrangements for accuracy and playability?
2. Fill in `docs/gear.md` with your rig, so lessons can use it as the worked example.
