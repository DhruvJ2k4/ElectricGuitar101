# Game design

> Structure and rewards follow `docs/plans/2026-12-19-journey-and-rewards.md` (J1 answered by Dhruv,
> 2026-12-19): 4 venue phases, 13 chapters, a song per chapter, test-outs, placement, and a curated
> launch set of rewards. Skills and timing come from `docs/curriculum/map.md`.

Status: draft for Dhruv's review · updated 2026-12-19
Goal of every mechanic: **keep people playing real minutes**. If a mechanic rewards something
other than hands on the guitar, it's wrong. This doc covers how progress feels.

## 1. Journey map (home screen)
- **Phases → chapters → lessons**, Duolingo-inspired, not copied. Four phases are venues the
  learner plays their way out of: **Bedroom → Garage → Club → Stage** (Arena after day 90). Each
  venue is one cinematic background, so the map changes as you move up.
- **13 chapters** in the first ~90 days. A chapter is one week by default (5 lessons + a song day +
  rest) and its pace flexes with the time a learner puts in. The copy never says "behind".
- **Nodes:** lesson (small), song day (medium), **phase stage** (large: the last chapter song of a
  venue, at Ch 2, 5, 10 and 13). Ch 13's song is the journey boss.
- **Chapter poster:** the chapter song's cover art is visible from Lesson 1, so every lesson reads
  as "one more piece of the song".
- The next node is always one tap from home ("Today: Lesson 7, 22 min"), with today's **side quest**
  directly under it.
- **No hard locks.** Nodes ahead are visible and can be previewed. Any chapter or phase can be
  opened early with a **test-out** (section 4). A completed node shows what you actually did: date,
  minutes, check result.
- Motion: the path draws in as you progress; the one hero effect on this screen is the
  song-unlock moment. Reduced motion: a static highlight and a sound.

## 2. Placement at onboarding
- After guitar, amp and mic setup, one question: **"Where are you starting?"** Beginner /
  Intermediate / Advanced. Then a **60-second play-along** (3 × 20 s, count-in and click).
- Beginner: the check is the first sound and mic test, and places at Ch 1, Lesson 1.
  Intermediate and Advanced: three segments of rising difficulty; the learner starts at the chapter
  of the **first segment missed**. Advanced learners who pass everything go Library-first.
- The result is one line and one button: "You start at **Chapter 6: Two Chords, Whole Song**."
  Earlier chapters show as *tested out* and stay open.
- **Start lower** is one tap. **Start higher** goes through a test-out.
- No mic: three tap questions place the learner, marked *self-placed*.
- Sign-in (Google / Apple only) comes after the first lesson finishes.
- Which skills each segment samples: `map.md`, section 5.

## 3. XP: only for playing
| Earns XP | XP |
|---|---|
| Each minute of lesson or side-quest playing time with an active section (audio detected, or the learner confirmed the self-check) | 10 / min |
| Passing a listening check | +50 |
| Honest self-check completed (no mic) | +30 |
| Practice log line written | +5 |
| Chapter song cleared at Slow | +150 |
| Phase stage cleared at Slow | +300 |

- **Never** XP for opening the app, reading text, watching an intro or tapping through.
- Tested-out lessons give **no XP and no badges**. Songs you test past stay playable for their tiers
  and badges.
- "Playing minutes" = minutes in playing sections while the session is running and the learner is
  active (input detected or step confirmed). Idle detection pauses the clock.
- Player level (1–30) is a light badge only. **XP is not the progress bar on the home screen.** The
  map and songs are.

## 4. Test-outs
- **Chapter test-out (any chapter), about 3–5 minutes:** any option of the previous chapter's song at Slow plus two
  quick checks of that chapter's new skills. Pass → every earlier chapter is marked *tested out*.
- **Phase test-out:** any option of the previous phase stage song at Slow. One check opens the whole phase.
- **Miss:** the result names the exact skill that slipped ("your changes to C ran late") and offers
  the chapter that teaches it. Retry any time, no penalty.
- **No mic: allowed**, marked *self-checked* (Dhruv, J1).
- Tested-out skills count as owned for song prerequisites in the Library.

## 5. Streak with a weekly freeze
- **What counts:** a full lesson, a song day, or the day's side quest. Each must include playing;
  a side quest needs at least 3 minutes active.
- **Rest day:** the learner picks one rest day a week (default Sunday). Skipping it doesn't break
  the streak; practising on it still counts.
- **Freeze:** one automatic freeze per week covers one missed practice day. It refills every
  Monday. It doesn't stack.
- **Breaking:** if the streak breaks, the copy is kind and specific ("12 days is real progress.
  Your fingers didn't forget. Try today's side quest?"). We show the **longest streak** too, so a
  break doesn't erase the record.
- **Decided (Dhruv):** a short day (side quest) counts toward the 30-day goal of 12 practice days.
  The app still recommends a couple of full lessons each week, especially on weekends ("2 full
  lessons this week. Saturday's free for one?").

## 6. Chapter songs and phase stages
- **Every chapter ends in a song** (13 in the first ~90 days). The song is built up across the
  week: each lesson's `apply` section is a piece of it, and song day puts it together.
- **2–3 song options per chapter** (Dhruv, 2026-12-19). The learner picks one at Lesson 1 and it
  becomes the chapter poster; switching is allowed before song day. Clearing any one option at Slow
  opens the next chapter. An original or public-domain fallback stays hidden as a safety net for
  licence-clean builds. Rules: `map.md`, section 4. Songs: `docs/curriculum/song-picks.md`.
- **Unpicked options land in the Library** as ready-now mini-courses tagged "from Chapter N". They
  never move the map but earn their own song badges, tiers and tone presets, so the Library fills
  up with songs the learner can already play.
- **Difficulty:** the **Gain dial, 1–10**, one number on a knob graphic, the only number on a song
  card (Dhruv, J1). Rubric in the journey plan, section 5. The path tops out around 5; 6–10 is the
  Library and Arena.
- **Tiers:** **Slow** (~60% of target tempo), **Steady** (~80%), **Stage** (100%). Clearing Slow
  opens the next chapter. Steady and Stage stay open forever and come back as side quests, so slow
  players are never blocked.
- **Pass rule:** the app listens for note and onset accuracy against the arrangement (thresholds
  set in the audio spike). There is always a self-check path, marked "self-checked" instead of
  "verified".
- **Phase stages** (Ch 2, 5, 10, 13) are chapter songs with a bigger stage: clearing one also
  closes the venue. Clearing any song gives a short replay of your own take (kept on device only)
  and a "first played on day N" stamp in the journey history.

## 7. Songs as mini-courses (Library)
- A song page looks like a streaming album page: cover art, the Gain dial, one Play button.
- Play builds a course: missing prerequisite skills pull in **the journey lessons that teach them**
  (never duplicates), then 2–4 section sessions at Slow, then song day.
- Honest sizing: "**3 sessions**" when ready, or "**6 skills to go, about 3 weeks**" when not.
- Journey lessons done inside a mini-course count on the journey too.
- Chapter options the learner didn't pick show here first, marked "from Chapter N" and ready now.

## 8. Side quests (replace the 5-minute lesson)
- 5–8 minutes, at least 3 playing. Keeps the streak, counts as a practice day, **never moves the map**.
- **One quest a day** on Today, under the main lesson, with one shuffle.
- Picked in this order: a fading skill due for spaced review (built from that lesson's
  `noTimeVariant`) → an open song tier → tone match after a new preset → an ear quest (weekly) →
  a jam (rest days) → a noise clean-up if hum was detected in a lesson.
- Offered on home, in reminders, and when the learner opens the app late in the evening.

## 9. Rewards: a curated few
Rule: **each time scale owns one reward type, and a session never has more than one celebration.**
Badges and tone presets don't get their own pop-ups; they arrive inside the session's one moment.
If two land together, the bigger shows and the smaller waits for the next reveal card:
song unlock > badge tier-up > reveal card.

| Time scale | Reward | What it is | When |
|---|---|---|---|
| Every lesson | **Reveal card** | One card flips at the end with one real fact from today ("Your chug held at 84 BPM"). Sometimes it carries a badge. | Launch |
| Every day | **Side quest** | Section 8. | Launch |
| Every chapter | **Cinematic song unlock** | Clearing the chapter song plays the one big moment: the next chapter's 2–3 song posters reveal full-screen, with sound, and the learner picks one. The unpicked ones drop into the Library. The cleared song's **tone preset** drops into your Rig ("Iron Man crunch"). | Launch |
| Ongoing | **Pick badges, 5 tiers** | Celluloid → wood → stone → metal → glowing tube. About 40 at launch across skill, song, habit, rig and genre families. Each genre world draws its badges in its own style, which is how it grows to hundreds. Real effort only, no luck. Each badge records the date and the take or check behind it. | Launch (~40) |
| Every week | **Weekly gig recap** | Rest-day story: minutes played (the headline), the week's best take (on device), the song cleared. | 2 weeks into beta |
| Every phase | **Avatar gear** | One big piece per venue cleared (strap, pedal, amp, stage outfit), plus genre-world cosmetics. | Once the art exists |

Launch set decided by Dhruv (J1, option A).

**Character and avatar** (ships with avatar gear): a guitarist avatar the learner customises
(silhouette, a guitar body matching their real guitar, amp, outfit). Their real rig from onboarding
appears as the avatar's gear, which ties the game layer to electric-specific teaching. Cosmetics
unlock with play, never with purchases in the MVP.

Guardrail: few features, each easy to find. Home shows today's lesson, today's side quest, the map
and the avatar; everything else is one tap deeper.

## 10. Skill view
- Not a second map. A read-only "what your hands can do" view with about 25 skills grouped by hand:
  fretting hand, picking hand, ears and time, rig.
- Each skill shows its last check result (or *tested out* / *self-checked*) and when it's next due
  for review. Faded = due for review, not "lost". Song prerequisites read from here.

## 11. Daily goal
- Default: **15 minutes** of playing. Options at onboarding: 5 / 15 / 25. The chosen goal also sets
  the expected chapter pace shown on the map.
- The goal ring fills only with playing minutes. Hitting it on 5 days a week is the real target.

## 12. Reminders
- Web Push (after Add to Home Screen on iPhone), with email as the backup. Default one a day, at the
  time the learner picked. Max one nudge plus one "streak at risk" a day. Quiet hours respected.
- Draft copy (plain, warm, no guilt, no hype). Dhruv approves the final copy:
  - Daily: "Lesson 3 of Chug is ready: palm muting. 22 minutes, or a quick side quest if today's busy."
  - Streak at risk (2 hours before the learner's bedtime setting): "Your 9-day streak is still
    open. Today's side quest keeps it."
  - After a missed day: "Missed yesterday? Normal. Your freeze covered it."
  - Sore fingers (Bedroom and early Garage): "Tender fingertips mean calluses are forming. Short and
    often beats one long session."
  - Song close: "Two lessons from playing Iron Man."
  - After 7 days away: "Your guitar's still in tune with you. Want a 5-minute side quest?"
- Never: fake urgency, invented social proof ("2,000 people practised today"), or guilt.

## 13. What we deliberately don't do (MVP)
Leaderboards, hearts or lives, losing XP, paywalled streak repair, gems or currency, and loot boxes.
Any of these can come back only if beta data shows they help people keep *playing*.

## 14. Metrics this design should move
Week-1 habit (practice days in the first 7), minutes actually played per week, chapter-song clears
(and phase-stage clears), test-out pass rate and where placed learners drop, streak breaks followed
by a return within 3 days. Definitions are in `docs/product-brief.md`.
