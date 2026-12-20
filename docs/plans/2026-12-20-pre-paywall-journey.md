# Pre-paywall journey: the first two weeks

Date: 2026-12-20 · Status: **draft, Dhruv's answers applied 2026-12-20 (section 8)** · Planning only, no app code.
Why this exists: Dhruv (2026-12-20): "Whatever happens before the paywall is the most important
part of it, as that decides the journey and the image that the person would create of the brand.
Let's focus on that more." Pricing lives in `docs/business/pricing-study.md`.

Builds on `docs/plans/2026-12-19-journey-and-rewards.md` (structure, rewards),
`docs/curriculum/song-picks.md` (songs), `docs/ux/sitemap-and-flows.md` (onboarding flow) and
`docs/curriculum/map.md` (skills). Where they say the same thing, this file doesn't repeat it.

## 1. What the free stretch has to do

By the paywall, a learner should be able to say four things, each one true:

1. **"I made real music on day 1."** First sound inside 2 minutes of Lesson 1, a recognisable riff
   by the end of it.
2. **"It actually listens to me."** Feedback is specific ("the 3rd note came early") and honest,
   never just "Great!".
3. **"It gets my rig."** It knew my guitar and amp, and my first clean tone sounded good.
4. **"I'm getting better, and I can see it."** A first song cleared and a reveal card with a real
   number from my own playing.

And one feeling: **this is made with care.** Every screen before the paywall gets the full design
treatment first. If something has to be rough in the MVP, it's after Chapter 2, not before.

## 1b. Two ways in (Dhruv, 2026-12-20)

"Somebody gets some free time or is scrolling on Instagram or Twitter... They open a quick link...
They might not even have to touch the guitars, see what they are getting out of it, and then pay
for it right away. This is how I would want most of my users to get the app."

| Way in | First win | First offer |
|---|---|---|
| **Link from social, no guitar nearby** (expected to be most users) | The **no-guitar taster**, about 2 minutes: hear this week's riff with the band, tap it on a live fretboard in time, see the journey | Right after the taster. "Start free with your guitar" is the other choice |
| **Guitar in hand** | Lesson 1: first sound by minute 2, ends playing a short hook with the band in song mode | Right after the Lesson 1 celebration |
| **Placed (intermediate, advanced)** | Pick any Library song at their level, get a short walkthrough of it | Right after the walkthrough |

Everyone who closes the first offer keeps going free until the **hard paywall at the end of
Chapter 2 (about day 8)**. Pricing details: `docs/business/pricing-study.md` section 4.

What this changes in the lessons: **Lesson 1 must end on a hook that sounds like a record** (band +
a little crunch), short enough to finish in one sitting. The taster uses the same riff, so a link
visitor who later picks up the guitar recognises it in Lesson 1.

## 2. The stretch, step by step

About 7 to 8 days for a beginner at the default pace (Bedroom shortened 2026-12-20 so the paywall comes right after the fun part: Ch 1 = 3 lessons + song day, Ch 2 = 2 lessons + song day; source of truth `docs/plans/2026-12-19-chapter-1-lessons.md` on `feat/chapter-1-lessons`). Placed learners (intermediate or advanced)
jump ahead, so section 6 covers them.

| When | Step | The moment that has to land | What could go wrong, and the fix |
|---|---|---|---|
| Minute 0 | **Welcome** | One honest line: 15 minutes a day, sore fingers are normal, we'll show real progress | Feels like every other app → cinematic Bedroom art, one line, one button |
| Minutes 1–3 | **Your guitar, your amp** | Pick from pictures, not names. The avatar holds *your* guitar | Doesn't know the gear → "not sure" always works |
| Minutes 3–4 | **Listening setup + tune** | Live meter jumps when you hit a string: "I hear you" | Mic blocked or noisy room → self-check path, no shame |
| Minute 4 | **Level question + 60-second play check** | Beginners: the check *is* their first sound | Feels like a test → copy says "warm-up", never "test" |
| Minutes 4–20 | **Lesson 1 (Ch 1)** | First sound by minute 2 of the lesson; ends on 2 bars of the chapter song | Too much talk → hands-only, theory banned in L1 |
| End of Lesson 1 | **Reveal card + sign in** | One real fact ("You hit 14 of 16 notes on the click"), then Google sign-in to save it | Sign-in wall feels like a trap → it's framed as "save today's progress" |
| Right after | **First offer** (closable) | Same paywall screen, yearly first; "Keep going free" is clear | Feels pushy → shown once, never as a pop-up again |
| Same session | **Add to Home Screen** | Short, visual steps; reminders start tomorrow | iPhone users skip → email reminder backup, banner on Journey |
| Days 2–3 | **Lessons 2–3** | Each lesson adds a piece of the song, played in song mode (band + a little crunch) | Sore fingertips day 2–4 → expected and named in the lesson ("this is normal, here's why") |
| Day 3 | **First side quest** | A 5-minute quest on a tired day still keeps the streak | Missed day → "Pick up where you left off", never "You broke your streak!" |
| Day 4 | **Ch 1 song day** | Song at Slow tempo with the band, then your take played back in the mix. **Cinematic unlock**: Ch 2 poster, first tone preset | Can't clear → section 4 |
| Days 5–6 | **Ch 2 lessons (2)** | Alternate picking, string crossing, muting: first "riff that sounds like a record" | Plateau → the 3 free Library songs give variety (section 3) |
| ~Day 7 | **Ch 2 song day = Bedroom stage** | The biggest moment so far: your take mixed with the band, first phase cleared, Bedroom → Garage | – |
| Right after (~day 8) | **Hard paywall** | Shown only after the celebration ends. Garage poster at the top | Feels like a bait-and-switch → the Welcome screen and the journey map show from day 1 that Chapters 1–2 are free |

## 3. The 3 free Library songs

Dhruv: "have 3 songs in the library that a person can try out whenever they want to."

The Library already shows the unpicked Chapter 1–2 song choices (they're free because those
chapters are free). So the 3 free songs should be **something extra**: famous songs from later in
the journey, arranged down to Chapter 1–2 skills, so they're playable in week 1 and also show what's
coming after the paywall.

Proposal (★), one per route plus one crowd favourite:

| Song | Free version | Full version (paid) | Why |
|---|---|---|---|
| **"Smoke on the Water"** (Deep Purple) | The riff on one string, single notes, Slow and Steady tiers | Ch 3, power chords | The most famous first riff in rock |
| **"Saadda Haq" intro** (Rockstar) | The hook on one string, arranged | Ch 3 intro, Ch 13 full boss song | Dhruv's own pick; makes the boss song a goal from week 1 |
| **"Iron Man"** (Black Sabbath) | The main riff as single notes on the low strings | Ch 5, power chords | Heavy, instantly recognisable, a different genre world |

Rules:
- Open from day 1, no prerequisites beyond Lesson 1. Each one is one short session at Slow tier.
- They give XP and can earn a badge, like any song, but never move the journey map.
- On each song page, one line: "The full version is in Chapter 3" (or 5, or 13). No price on the song page.
- All three are `unlicensed-dev-only` like every famous song, and need the same ear check before
  building. If any fails the ear check, swap in another later-chapter song arranged the same way.

## 4. When someone gets stuck before the paywall

Getting stuck in the free part is the most likely reason people never reach the paywall.

- **Song day missed three times:** offer the Slow-er tier (70% tempo) and say why: "Speed comes
  last. Clean first."
- **Feedback can't hear well** (noisy room, phone mic far away): after two bad reads, suggest moving the
  phone or switching to the self-check path for that step. Never blame the learner.
- **Away for 3+ days:** next open goes straight to a 5-minute warm-up on the last skill, then the next
  lesson. No streak guilt.
- **Fingers hurt:** a "sore fingers" button in the lesson menu swaps today's lesson for a lighter,
  shorter one and explains calluses honestly.
- **Chapter 1 song too hard on the first try:** the reveal card shows the one note group that slipped
  and gives a 2-minute drill on it.

## 5. What we measure (for the MVP and beta)

| Measure | Target to aim for (our guess, check in beta) |
|---|---|
| Time from Start to first sound | under 4 minutes |
| Finish Lesson 1 | 70% of people who start onboarding |
| Come back on day 2 | 40% |
| Clear the Chapter 1 song | 35% |
| Link visitors who finish the taster | 60% |
| Buy at the first offer | not set, measure in beta |
| Reach the hard paywall (clear Chapter 2) | 20% |
| Try at least one free Library song | 30% of learners by day 7 |
| Input-to-feedback latency | under 50 ms (audio rule) |

These targets are guesses, not benchmarks. Beta data replaces them.

## 6. Placed learners (intermediate and advanced)

Decided (Dhruv, 2026-12-20): after placement, show the Library filtered to their level and let
them **pick the song they want to play**. Walk them through that one song (prerequisites they
already have are ticked, two or three short sections at Slow tier), then show the offer. If they
close it, they continue free from their placed chapter; tested-out chapters stay open to play.

## 7. The showable MVP (what Dhruv needs before the survey)

Dhruv will run the price survey "once I have a proper MVP to show to somebody". That build is:

| Piece | Workstream | State today |
|---|---|---|
| **No-guitar taster** (riff with band, tap-along fretboard, journey glimpse, first offer) | W12 design, W5 build | New, specified here |
| Onboarding (guitar, amp, listen, tune, level, play check) | W12 design, W5 build | Designed in v3, not built |
| Lessons for Chapters 1–2 (5 lessons + 2 song days) | W3 | Being rewritten on `feat/chapter-1-lessons` |
| Listening feedback for single notes and timing | W1 spike → W14 | Spike started |
| Tuner and metronome | W14 | Not built |
| Journey map (Bedroom), reveal card, song unlock | W15 | Planned |
| 3 free Library songs, arranged and ear-checked | W4 | Picked here, not arranged |
| Sign-in (Google), Add to Home Screen, reminders | W7, W6 | Not built |
| Paywall screen (first offer + hard paywall) that shows prices but **doesn't charge** | new, small | This plan + pricing study |

Claude tells Dhruv when this build is ready for the survey.

## 8. Decided (Dhruv, 2026-12-20)

1. Free Library songs: **one-string Smoke on the Water, Saadda Haq intro, Iron Man.**
2. Free learners get **full Premium feedback** in Chapters 1–2.
3. Placed learners: **pick a Library song, get walked through it, then the offer** (section 6).
4. **"Sore fingers" button: yes**, from Chapter 1.
5. **Earlier first offer** after the taster or Lesson 1 (section 1b). Hard paywall stays at the end of
   Chapter 2 unless Dhruv says otherwise (open question 1 in the pricing study).
