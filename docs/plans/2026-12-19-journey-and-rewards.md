# Journey and rewards plan

Date: 2026-12-19 · Status: **draft, J1 answered 2026-12-19** (section 10) · Planning only, no app code.
Builds on `docs/curriculum/map.md` (skills and timing), `docs/game-design.md` (XP, streak, stages) and
`docs/plans/2026-12-19-design-review.md` (Dhruv's decisions). Where this file and those differ on
**structure or rewards**, this file wins once Dhruv answers J1. The skill order in the map does not change.

## 0. Dhruv's decisions this plan applies
- Journey = **phases → chapters → lessons**, Duolingo-inspired, not copied.
- **Every chapter ends in a famous milestone song**, rated on a difficulty scale.
- **Test-outs** open any chapter. No hard locks.
- Onboarding asks **level** (beginner / intermediate / advanced), then a **60-second play-along placement check**.
- **Lesson 1 is hands-on only.** Lesson 2 may bring in light theory.
- **Songs also work as short standalone mini-courses** with prerequisites.
- **Daily side quests replace the 5-minute lesson.**
- Rewards: a **curated few**, not all seven at once.

## 1. The shape in one picture

```
Phase  (a venue, ~2–5 weeks, ends in a phase stage)
 └─ Chapter  (= one week: 5 lessons + 1 song day)
     └─ Lesson  (15–25 min, one new skill, template unchanged)
Side quest (5–8 min, daily, beside the path, keeps the streak, never moves the map)
```

**Why a chapter is one week.** The week in `map.md` is already 5 lesson days, a review/song day and a rest
day. Making that week a chapter gives the learner **a new song every week**, which is the most frequent big
win we can offer honestly. Thirteen weeks = 13 chapters = 13 songs in the first 90 days, instead of 4.
The four existing milestone stages (≈ day 10, 30, 60, 90) become the **phase stages**: the last song of each phase.

A learner who misses days slides right; a chapter can take 9 days instead of 7 and nothing is lost.
**Decided (Dhruv, J1):** one week is the default, and chapter pace flexes with how much time each learner puts in
(a 25-min/day learner can finish a chapter in 4–5 days; a 5-min/day learner takes longer, and the copy never calls that "behind").

## 2. Phases: venues you play your way out of

Each phase is a place a guitarist actually plays, so the map art changes as you move up
(each venue is one cinematic background, made from `docs/brand/art-prompts.md`).

| Phase | Venue | Skill | Chapters | Days (target) | Phase stage |
|---|---|---|---|---|---|
| 1 | **Bedroom** | Plug in, first riffs | 1–2 | 1–7 (short, see chapter-1-lessons plan) | Ch 2 song |
| 2 | **Garage** | Power chords and muting | 3–5 | 8–28 | Ch 5 song |
| 3 | **Club** | Open chords and strumming | 6–10 | 29–63 | Ch 10 song |
| 4 | **Stage** | Lead basics and full songs | 11–13 | 64–85 | Ch 13 song (journey boss) |
| 5 | **Arena** (later) | Barre chords, more boxes, faster rhythm | 14+ | 91+ | sketched only |

Phase 3 is the longest because open chords are where most early quitting happens (`pain-points.md`). So it
has the most chapters, which means **more, smaller song wins exactly where it's hardest.**

## 3. The 13 chapters

> **Song picks re-checked 2026-12-19 in `docs/curriculum/song-picks.md`** (Western + Hindi per chapter,
> skills fit, Gain scores, batch S1 open). Where the table below differs, that file wins.

Difficulty is the proposed **Gain dial, 1–10** (section 5). Every chapter has a famous song and an
original or public-domain fallback, so a beta build is never blocked. **All famous songs are
`unlicensed-dev-only` and unverified:** someone checks key, tempo and the playable part against the
recording before we build. Hindi picks are Claude's (Dhruv said "you pick") and need the same check.

| Ch | Title | New skills (from `map.md`, in order) | Chapter song (famous) | Hindi option | Fallback (licensed) | Gain |
|---|---|---|---|---|---|---|
| 1 | **First Sound** | plug in, clean tone, tune, pick open strings, first frets on low E | "Seven Nation Army" riff, one string, slow | "Sinbad the Sailor" riff (Rock On!!) | "Ode to Joy" low strings (PD) | 1 |
| 2 | **Riffs in Time** | alternate picking, E/A string crossing, click, muting, frets 0–5 | "Come As You Are" riff | "Dhoom Pichak Dhoom" intro (Euphoria) | original "Monsoon Riff" | 2 |
| 3 | **Two-Finger Thunder** | 6th-string power chord, moving it, crunch and gain staging | "Smoke on the Water" (power-chord version) | "Rock On!!" title track | original 3-chord riff | 2 |
| 4 | **Chug** | palm muting, steady eighth chugs, 5th-string roots | "You Really Got Me" | "Sayonee" (Junoon) | original chug verse | 3 |
| 5 | **Power Moves** | root switching, 3-note power chord, accents and stops | "Iron Man" main riff | — | original stop-start rocker | 3 |
| 6 | **Two Chords, Whole Song** | Em, Am, arched fingers, down-strums | "A Horse with No Name" | — | "Scarborough Fair" (trad.) | 2 |
| 7 | **E, A, D** | E, A, D shapes, down-up eighths with a moving arm | "Wild Thing" | — | "Oh! Susanna" (PD) | 2 |
| 8 | **G and C** | G, C, anchor and pivot fingers | "Knockin' on Heaven's Door" | "Tum Se Hi" (Jab We Met) | "Amazing Grace" (PD, 3/4) | 3 |
| 9 | **The Pattern** | one strum pattern with missed strums, change on beat 1 | "Pichle Saat Dinon Mein" (Rock On!!) | (is the Hindi pick) | original strummer | 3 |
| 10 | **Changes** | one-minute change drills, mini-F, a full song with no stops | "Kun Faya Kun" (Rockstar) | (is the Hindi pick) | original 4-chord song | 4 |
| 11 | **Box 1** | pentatonic box 1, alternate picking on single notes, two-hand muting | "Sunshine of Your Love" riff | — | original lead lick | 3 |
| 12 | **Bend and Talk** | hammer-on, pull-off, half-step bend, vibrato, call and response | "Knockin' on Heaven's Door", now the solo | — | original fill over a backing track | 4 |
| 13 | **Full Stage** | riff → chords with no gap, tone switch mid-song, stamina, recovering from mistakes | **"Saadda Haq"** (Rockstar), simplified | (is the Hindi pick) | original boss song | 5 |

Notes:
- Ch 12 deliberately reuses a song the learner strummed in Ch 8. Playing the solo over chords you already
  own is the "I'm a guitarist now" moment.
- "Smells Like Teen Spirit" (Gain 4) and "Wonderwall" (Gain 4) go in the Library as stretch mini-courses,
  not on the path: both are harder than they look for a 30- or 60-day learner.
- The five existing lesson files map onto Ch 1–2 (L0-01, L0-02, L1-01 → Ch 1; L1-02, L1-03 → Ch 2).
  L0-01 needs a light rewrite so the very first lesson has a sound in the first two minutes (section 4).

### Inside a chapter

| Day | Node | What happens |
|---|---|---|
| 1 | Lesson 1 | **Hands first.** The new skill with zero theory. Ends playing a 2-bar piece of the chapter song. |
| 2–5 | Lessons 2–5 | One new skill each. Theory only when the hands need it, 3 min at most. Each `apply` section is a piece of the chapter song, so the song builds up across the week. |
| 6 | **Song day** | Spaced review, then the chapter song at **Slow** tier. Clearing Slow opens the next chapter. |
| 7 | Rest | Rest day, or a side quest. |

The chapter song is visible from Lesson 1 as the chapter's poster, so every lesson reads as "one more piece of
the song", not an abstract drill. Steady and Stage tiers (80% and 100% tempo) stay open forever and come
back as side quests.

## 4. Onboarding placement and the first two lessons

### Level question → 60-second play-along
After guitar, amp and mic setup, one question: **"Where are you starting?"** Beginner / Intermediate / Advanced.
Then a play-along of 60 seconds, with a count-in and a click. What we listen for depends on the answer:

| Picked | 60-second check (3 × 20 s) | Places at |
|---|---|---|
| Beginner | pick the open low E four times on the click, then any string you like (it's the mic test and the first sound) | Ch 1, Lesson 1 |
| Intermediate | 1) single-note riff on E/A (Ch 2 level) · 2) palm-muted power chords (Ch 5) · 3) Em–G–C–D changes (Ch 9) | the chapter of the **first segment missed** |
| Advanced | 1) power chords with stops (Ch 5) · 2) chord changes on beat 1 (Ch 10) · 3) box-1 lick with a bend (Ch 12) | first segment missed, or **Phase 5 / Library-first** if all pass |

- The result is one line and one button: "You start at **Chapter 6: Two Chords, Whole Song**." Earlier chapters show
  as *tested out* and stay open to play.
- **Start lower** is always one tap. **Start higher** goes through a test-out.
- No mic: three tap questions ("Can you play a power chord in time?", "Switch G to C without stopping?", "Bend a
  note to pitch?") place the learner, marked *self-placed*.
- Sign-in (Google / Apple) comes after the first lesson finishes, as decided. For a placed learner that's the first
  lesson of their chapter.

### Lesson 1 (everyone at Ch 1)
Hands only, no words about theory. Plug in (cable order shown as one picture), clean sound, tune with the app, and
**first sound inside two minutes**. Then pick the low E on the click, find frets 3 and 5, and play the first two bars
of the Ch 1 song slowly. It ends on music, not on a lecture.

### Lesson 2
Brings in the first light theory, only what lesson 1's hands already touched: the six string names and how to read
one line of tab (2–3 minutes in total, then straight back to playing).

## 5. Song difficulty: the Gain dial (1–10)
One number on a knob graphic, the only number on a song card. Rubric (scored by whoever verifies the arrangement):

| Factor | Adds |
|---|---|
| Target tempo (relative to the techniques in it) | 0–3 |
| Chord or position changes per bar | 0–2 |
| Number of techniques (palm mute, strum pattern, bends…) | 0–2 |
| Length and stamina (full song vs. loop) | 0–2 |
| Hand independence (riff + chords, muting while picking) | 0–1 |

The first 90 days top out around 5. Gain 6–10 is the Library and Phase 5, so the dial has honest room to grow.

## 6. Test-outs
- **Chapter test-out (any chapter):** about 3–5 minutes. The previous chapter's song at Slow tier plus two quick
  checks of that chapter's new skills. Pass → every chapter before it is marked *tested out*.
- **Phase test-out:** the previous phase stage song at Slow tier. One check, opens the whole phase.
- Tested-out lessons give **no XP and no badges** (existing rule). Songs you test out of stay available to play
  for their tiers and badges.
- Miss → the result names the exact skill that slipped ("your changes to C ran late") and offers the chapter where
  it's taught. Retry any time.
- Self-check (no mic) test-outs: **allowed, marked "self-checked"** (Dhruv, J1).

## 7. Songs as mini-courses (Library)
A song page in the Library looks like a streaming album page: cover art, the Gain dial, one Play button. Tapping
Play builds a course on the spot:

1. **Prerequisites.** Each song lists the skills it needs (from the skill view). Skills the learner already has
   (from the journey, placement or a test-out) are ticked. Missing ones pull in **the journey lessons that teach
   them**, never duplicates.
2. **Song sections.** 2–4 short sessions, one per section (intro riff, verse, chorus, ending), each at Slow tempo first.
3. **Song day.** Slow tier clear, then Steady and Stage later.

Honest sizing on the page: "**3 sessions**" when you're ready, or "**6 skills to go, about 3 weeks**" when you're
not. Journey lessons done inside a mini-course count on the journey too, so nobody repeats work.

## 8. Side quests (replace the 5-minute lesson)
5–8 minutes, at least 3 minutes playing, keeps the streak, counts as a practice day, never moves the map.
**One quest a day** on Today, under the main lesson, with one shuffle.

| Quest type | Example | Picked when |
|---|---|---|
| Fading skill | "Palm-mute chugs, 80 → 88 BPM" | a skill is due in spaced review (first priority) |
| Tier push | "Iron Man at Steady" | a cleared song has an open tier |
| Tone match | "Dial the Ch 4 crunch on your amp" | after a new tone preset unlocks |
| Ear | "Which pickup is this?" | once a week |
| Jam | "5 minutes over the Bombay Fuzz backing track" | rest days |
| Clean-up | "Kill the hum: three fixes" | if noise was detected in a lesson |

## 9. Rewards: which ones, and when
Rule: **each time scale owns one reward type, and a session never has more than one celebration.** Badges, tone
presets and gear don't get their own pop-ups; they arrive *inside* the session's one moment.

| Time scale | Reward | What it is | Launch? |
|---|---|---|---|
| Every lesson | **Reveal card** | One card flips at the end: one real fact from today ("Your chug held at 84 BPM"). Sometimes it carries a badge. | MVP |
| Every day | **Side quest** | Section 8. | MVP |
| Every chapter (week) | **Cinematic song unlock** | Clearing the chapter song plays the one big moment: next chapter's song poster reveals full-screen, with sound. The cleared song's **tone preset** drops into your Rig ("Iron Man crunch"). | MVP (tone bundled in) |
| Ongoing | **Pick badges, 5 tiers** | Celluloid → wood → stone → metal → glowing tube. About 40 at launch across skill, song, habit, rig and genre families; each genre world draws its badges in its own style, which is how it grows to hundreds. Real effort only, no luck. | MVP (~40) |
| Every week | **Weekly gig recap** | Rest-day story: minutes played (the headline), the week's best take (kept on device), the song you cleared. | 2 weeks into beta |
| Every phase | **Avatar gear** | One big piece per venue cleared (strap, pedal, amp, stage outfit), plus genre-world cosmetics from songs in that world. | After the art exists |

If two moments land in one session, the bigger one shows and the smaller one waits for the next reveal card:
song unlock > badge tier-up > reveal card.

**Never**, as before: leaderboards, lives, losing XP, currency, loot boxes, paid streak repair.

## 10. Batch J1 (for Dhruv)
Reply like "1A 2A 3B". Claude's pick is marked ★.

1. **Phase names**: A ★ venues (Bedroom → Garage → Club → Stage) · B skill names (Plug In → Power → Strum → Lead) · C numbers only (Phase 1–4)
2. **Chapter length**: A ★ one week (5 lessons + song day, 13 songs in 90 days) · B two weeks (fewer, bigger songs) · C varies by skill
3. **Difficulty scale**: A ★ Gain dial 1–10 · B 1–5 picks · C Easy / Medium / Hard
4. **Test-outs without a mic**: A ★ allowed, marked "self-checked" · B mic required · C allowed in phases 1–2 only
5. **Rewards at launch**: A ★ reveal card + side quest + song unlock (with tone preset) + ~40 badges; recap after 2 beta weeks; gear once art exists · B same, plus the weekly recap at launch · C all seven at launch
6. **Western vs. Hindi songs**: A one song per chapter, about a third Hindi (as in the table) · B ★ learner picks Western or Hindi at each chapter where both are verified · C Western on the path, Hindi in the Library

### J1 answers (Dhruv, 2026-12-19)
1. Venues: **yes**. 2. Chapter length: **1 week by default, flexes with time put in**. 3. Difficulty scale: **A, Gain dial
1–10** (confirmed in his follow-up the same evening). 4. No-mic test-outs: **A, allowed and
marked self-checked**. 5. Rewards at launch: **A**. 6. Songs: **B, learner picks Western or Hindi per chapter where both
are verified** (so the Hindi column needs a verified option for as many chapters as possible).

**Superseded 2026-12-19 (Dhruv):** each chapter offers **2–3 song options**; the learner picks one,
and the unpicked ones go to the Library to learn any time. Rules in `map.md` section 4 and
`game-design.md` section 6.

## 11. After J1
1. Update `docs/curriculum/map.md` and `docs/game-design.md` to this structure (no skill order changes). **Done 2026-12-19** (branch `feat/curriculum-journey-align`). Open follow-ups from it: L0-01 rewrite for the two-minute first sound; `noTimeVariant` in the lesson template becomes the side-quest source; `product-brief.md` still says regions and two stages.
2. Badge catalogue v1 (the ~40), as data in `content/badges/` with a schema.
3. Chapter and song schema in `content/` (chapter → lessons, song → prerequisites, Gain score, tiers, licence flag).
4. Researcher verifies the 13 chapter songs and Hindi options for playability at their chapter.
5. UX: journey map with venues, chapter poster, song unlock moment, reveal card, side quest card.
