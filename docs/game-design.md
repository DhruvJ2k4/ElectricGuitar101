# Game design

> Journey structure and rewards are being replanned in `docs/plans/2026-12-19-journey-and-rewards.md`;
> where they differ, that plan wins once Dhruv answers batch J1.

Status: draft for Dhruv's review · 2026-12-19
Goal of every mechanic: **keep people playing real minutes**. If a mechanic rewards something
other than hands on the guitar, it's wrong. Curriculum timing comes from
`docs/curriculum/map.md`. This doc covers how progress feels.

## 1. Journey map (home screen)
- One continuous path through 6 regions, one per level: L0 Setup · L1 First sounds and riffs ·
  L2 Power chords and muting · L3 Open chords and strumming · L4 Lead basics · L5 Full songs.
- **Nodes:** lesson (small), review/song day (medium), **milestone song** (large, a "stage").
  Four stages sit at roughly day 10, 30, 60 and 90.
- The next node is always one tap from home ("Today: Lesson 7, 22 min"), with "Only 5 minutes?"
  directly under it.
- Nodes ahead are visible but locked; you can preview them, so the road is honest about length.
  A completed node shows what you actually did: date, minutes, check result.
- **Skipping ahead:** a returning player (like an ex-acoustic player) can take a placement check
  at the start of any level. Pass the check to unlock the level, with no XP for skipped lessons.
- Motion: the path draws in as you progress; the one hero effect on this screen is the
  stage-unlock moment. Reduced motion: a static highlight and a sound.

## 2. XP: only for playing
| Earns XP | XP |
|---|---|
| Each minute of lesson playing time with an active section (audio detected, or the learner confirmed the self-check) | 10 / min |
| Passing a listening check | +50 |
| Honest self-check completed (no mic) | +30 |
| Practice log line written | +5 |
| Milestone song cleared | +300 |

- **Never** XP for opening the app, reading text, watching an intro or tapping through.
- "Playing minutes" = minutes in playing sections while the lesson is running and the
  learner is active (input detected or step confirmed). Idle detection pauses the clock.
- Levels exist only as a light badge (player level 1–30). **XP is not the progress bar on the
  home screen.** The map and songs are.
- Weekly summary shows **minutes actually played**, not XP, as the headline number.

## 3. Streak with a weekly freeze
- **What counts:** a full lesson, a review/song day, or the 5-minute lesson. Each must include
  playing; the 5-minute lesson needs at least 3 minutes active.
- **Rest day:** the learner picks one rest day a week (default Sunday). Skipping it doesn't break
  the streak; practising on it still counts.
- **Freeze:** one automatic freeze per week covers one missed practice day. It refills every Monday.
  It doesn't stack.
- **Breaking:** if the streak breaks, the copy is kind and specific ("12 days is real progress.
  Your fingers didn't forget. Start with 5 minutes?"). We show the **longest streak** too, so a
  break doesn't erase the record.
- **Decided (Dhruv):** a 5-minute day counts toward the 30-day goal of 12 practice days. The app
  still recommends at least a couple of full lessons each week, especially on weekends, and the
  weekly summary nudges toward them ("2 full lessons this week. Saturday's free for one?").

## 4. Milestone songs (boss songs)
- One per region gate: riff song (~day 10), power-chord song (~day 30), open-chord strum song
  (~day 60), boss song (~day 90). Candidates are listed in the curriculum map.
- A stage has 3 tiers: **Slow** (around 60% of target tempo), **Steady** (around 80%), **Stage**
  (full target tempo). Clearing *Slow* opens the next region. *Steady* and *Stage* are badges for
  later, so slow players aren't blocked.
- **Decided (Dhruv):** clearing the Slow tier unlocks the next region.
- Pass rule: the app listens for note and onset accuracy against the arrangement (thresholds set in
  the audio spike). There is always a self-check path: play it through, rate it honestly, and it's
  marked "self-checked" instead of "verified".
- Clearing a stage gives a short replay of your own take (kept on device only), plus a
  "first heard on day N" stamp for the journey history.

## 5. Skill tree
- Not a second map. It's a read-only "what your hands can do" view with about 25 skills grouped by
  hand: fretting hand (finger independence, power chord shape, open chords, bends…), picking hand
  (alternate picking, string crossing, strumming, palm muting), ears and time (tuning, staying on
  the click), rig (clean tone, crunch, noise control, pickup choice).
- Each skill shows its last check result and when it's next due for review (from the spaced review).
  Faded = due for review, not "lost".

## 5b. Badges, character and avatar (Dhruv's ask, to design in UX/brand)
- **Badges:** earned for real things only: first tuning by ear, first riff verified, 7-day streak,
  first stage cleared, 10 hours played, first clean palm-muted chug, fixed your hum. Each badge
  records the date and the take or check behind it.
- **Character/avatar:** a player profile with a guitarist avatar the learner customises (silhouette,
  guitar body shape matching their real guitar, amp, stage outfit). Cosmetics unlock with
  milestones and played minutes, never with purchases in the MVP.
- **Rig as character:** their real guitar and amp from onboarding appear as the avatar's gear,
  which ties the game layer to electric-specific teaching.
- Guardrail: few features, each easy to find. Home shows today's lesson, the map, and the avatar;
  everything else is one tap deeper.

## 6. Daily goal
- Default: **15 minutes** of playing. Options at onboarding: 5 / 15 / 25.
- The goal ring fills only with playing minutes. Hitting it on 5 days a week is the real target,
  and that's what the weekly summary celebrates.

## 7. The 5-minute "no time today" lesson
Exactly as defined in each lesson's `noTimeVariant`: 1 min tuning → 3 min the current drill at a
slower tempo → 1 min check or self-check. It keeps the streak and counts as a practice day. It
doesn't move the map forward, and the full lesson waits. Offered on home, in reminders, and when
the learner opens the app late in the evening.

## 8. Reminders
- Web Push (after Add to Home Screen on iPhone), with email as the backup. Default one a day, at the
  time the learner picked. Max one nudge plus one "streak at risk" a day. Quiet hours respected.
- Draft copy (plain, warm, no guilt, no hype). Dhruv approves the final copy:
  - Daily: "Lesson 8 is ready: first power chord. 22 minutes, or 5 if today's busy."
  - Streak at risk (2 hours before the learner's bedtime setting): "Your 9-day streak is still
    open. Five minutes keeps it."
  - After a missed day: "Missed yesterday? Normal. Your freeze covered it."
  - Sore fingers week (days 3–14): "Tender fingertips mean calluses are forming. Short and
    often beats one long session."
  - Milestone close: "You're two lessons from your first song stage."
  - After 7 days away: "Your guitar's still in tune with you. Want a 5-minute warm-up?"
- Never: fake urgency, invented social proof ("2,000 people practised today"), or guilt.

## 9. What we deliberately don't do (MVP)
Leaderboards, hearts or lives, losing XP, paywalled streak repair, gems or currency, and loot boxes.
Any of these can come back only if beta data shows they help people keep *playing*.

## 10. Metrics this design should move
Week-1 habit (practice days in the first 7), minutes actually played per week, milestone-stage
clears, streak breaks followed by a return within 3 days. Definitions are in `docs/product-brief.md`.
