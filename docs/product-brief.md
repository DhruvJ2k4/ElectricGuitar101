# Product brief: ElectricGuitar101 (working name)

Status: draft for Dhruv's review · 2026-12-19 (updated to the journey plan) · Sources: kickoff brief and the brainstorm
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
Shape: **phases → chapters → lessons** (`docs/plans/2026-12-19-journey-and-rewards.md`). The MVP is
**Phases 1–2 (Bedroom, Garage) = Chapters 1–5, days 1–28**, one famous song per chapter.
1. Onboarding: pick your guitar and amp visually, set up listening, pick your level (beginner /
   intermediate / advanced) and do a **60-second play-along placement check**. Lesson 1 comes next;
   **sign in with Google or Apple after lesson 1** (no email form). Add to Home Screen is taught for reminders.
2. The tuner (mic or interface), always one tap away.
3. **Chapters 1–5**: a song day each; Ch 1 has 3 lessons, Ch 2 has 2 (short on purpose, paywall after Ch 2), Ch 3–5 have 5; 15–25 min a lesson with at least 70% playing.
   Lesson 1 is hands only; light theory starts in lesson 2.
4. **Five chapter songs**, each with a Western or Hindi pick where both are verified (learner
   chooses), an original or public-domain fallback, the Gain difficulty dial (1–10) and Slow / Steady /
   Stage tiers. Clearing Slow opens the next chapter. Ch 2 and Ch 5 songs are the phase stages.
5. **Test-outs** for any chapter (self-checked allowed without a mic), and placement for returners.
6. **Daily side quests** (5–8 min, keep the streak, never move the map), replacing the 5-minute lesson.
7. Listening checks for tuning, single notes and onsets; a self-check path everywhere.
8. Journey map (venues), playing-only XP, a streak with a weekly freeze, a daily goal, a skill view.
9. **Rewards at launch, one celebration per session:** lesson-end reveal card, side quest, cinematic
   song unlock (with the song's tone preset dropped into Rig), ~40 pick badges in 5 tiers. The weekly
   gig recap follows 2 weeks into beta; avatar gear once the art exists.
10. Library: the Phase 1–2 songs as streaming-style playlist pages, each a short mini-course with prerequisites.
11. "Your rig" panel: an interactive model of a generic amp and guitar controls, with suggested
    settings per lesson and unlocked tone presets.
12. Reminders through Web Push, with email as the backup.
13. Accounts and progress sync (Supabase); works offline once installed (PWA).

## Non-goals (MVP)
Acoustic track · Chapters 6–13 (days 29–85) beyond a preview (the map shows them; test-outs still open them once content exists) · social
features, leaderboards · teacher feedback · native apps · languages other than English · taking real
payments (the MVP shows the paywall from `docs/business/pricing-study.md` but doesn't charge) · recognition of every chord shape (other chords use self-checks) · real-song
licensing (Dhruv, 2026-12-20: lessons are built on the picked real songs and used in the private beta;
licensing is settled by Dhruv before public launch).

## Anti-goals (a failure even if it "works")
Fake progress (XP for opening the app), invented testimonials or stats, hype ("learn in 7 days"),
uploading recordings without opt-in, shame-based reminders.

## Metrics
| Metric | Definition | Why |
|---|---|---|
| Activation | Finished onboarding **and** tuned with the app **and** completed lesson 1 (of their placed chapter), in the first session | First real playing moment |
| Week-1 habit | Practice days in days 1–7 (target to set after beta; 4 or more as the first guess) | Early predictor of staying |
| Week-4 retention | Practised at least once in days 22–28 | Whether the habit survived the sore-finger phase |
| Minutes actually played | Active playing minutes per learner per week (median) | Our real north star |
| Song clears | % of activated learners clearing each chapter song at Slow tier (Ch 1–5); Ch 2 and Ch 5 are the phase stages | Song-based success |
| 30-day success | 12 or more practice days out of 30 + tunes alone + the Ch 2 and Ch 5 songs cleared at Slow (verified or self-checked) | Brainstorm definition |
| Would-pay | Beta survey: Van Westendorp price questions + "how disappointed if gone" | Feeds the paywall decision |

Targets are set after the first 5–10 learner test, not invented now.

## Decided 2026-12-19
- A 5-minute day counts toward 12-of-30; full lessons are still recommended weekly, especially weekends.
- The full F barre chord comes after day 90.
- Clearing a song's Slow tier unlocks the next chapter.
- Hindi song candidates: Claude picks, Dhruv checks (see the curriculum map).
- The game layer adds badges and a customisable guitarist avatar, with a deliberately small feature set.
- Look and feel: modern, dark, minimalist guitarist feel (not stark), with its own niche.

- Journey (J1): venue phases; chapters are one week by default and flex with time put in; no-mic
  test-outs allowed and marked self-checked; learner picks a Western or Hindi song per chapter.
- Onboarding (D1): level pick + 60-second placement; sign in after lesson 1, Google/Apple only.
- Side quests replace the 5-minute lesson. Rewards launch with the curated four (above).

## Open questions for Dhruv
1. Who checks real-song arrangements for accuracy and playability?
2. Fill in `docs/gear.md` with your rig, so lessons can use it as the worked example.
