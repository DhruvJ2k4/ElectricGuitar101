# Brainstorm summary (Phase 0, step 1)

Date: 2026-12-19 · Status: **waiting for Dhruv's OK** to move on to steps 2–4
(product brief, curriculum, game design).

Lines marked **Dhruv** are what Dhruv said. Lines marked **Call** are Claude's proposals; Dhruv
handed over curriculum, gear and theory planning, and can overrule any of them.

## 1. Audience and the first 100 users
- **Dhruv:** global and mostly English-speaking, but launching **India first** through his own
  Instagram and Twitter. A few Hindi songs in the mix.
- **Call:** the first 100 are English-speaking Indian beginners, roughly 18–35, who **own an
  electric guitar and an amp already, or just bought them**. That includes returners like Dhruv
  (played acoustic years ago, now restarting on electric). A smaller global slice comes in
  through the same posts.
- **Call:** we recruit them through Dhruv's socials plus the Reddit posts in step 8. We never
  buy ads before the beta.

## 2. Day-1 gear
- **Dhruv:** an electric guitar, an amp and a cable are required. Acoustic comes later.
- **Call:** onboarding asks which guitar (body type, pickups, selector) and which amp (or
  headphones on the amp) the learner has, then sets lesson language to match ("flip your 3-way
  to the neck pickup"). People with no amp get a short "what to buy" page, which is not a
  full course.

## 3. What success after 30 days means
- **Dhruv:** success is measured in **songs the learner can play well**. Each song is a stepping
  stone on the journey.
- **Call:** after 30 days a successful learner has:
  1. practised on at least 12 of the 30 days (habit; the streak freeze helps here),
  2. tuned up on their own, with no help needed,
  3. cleared the first two song milestones, verified by the app listening or by an honest self-check.
- **Call: the milestone ladder** (all tempos are targets to test, not promises):

| ~When | Milestone | Skill it proves | Example songs (candidates) |
|---|---|---|---|
| Day 7–10 | **Riff song** | Single notes on 1–2 strings, alternate picking, steady beat | Original riff; public-domain melody; Western example: a famous one-string riff |
| Day 21–30 | **Power-chord song** | 2–3 power chords, changes in time around 70–80 BPM, palm muting | Original rock song; Hindi/Western rock with simple power-chord verses |
| Day 45–60 | **Open-chord strum song** | 3–4 open chords, a strumming pattern | Public-domain folk; a pop/rock strummer |
| Day 75–90 | **Boss song** | Riff + chords + a short lead fill, full arrangement | **"Saadda Haq" (Rockstar)** as the stretch goal, if its parts fit a 90-day learner |

- **Dhruv:** don't worry about licensing until release. **Call:** real songs live in `content/`
  with a `licence: unlicensed-dev-only` flag, so they can't reach a public build or the beta
  by accident. Before the 30-person beta we either clear them or swap in originals.
  Clearing them is your call.

## 4. How we differ (the wedge)
- **Dhruv:** lead with **D: made for India** (Hindi rock alongside Western songs, ₹ pricing later),
  backed by **C: built for busy adults** (15 minutes a day, a "no time today" lesson), with
  example songs. Own-rig coaching (A) and specific listening feedback (B) stay in the product as
  proof points.
- **Call:** competitor claims (Fender Play, Yousician, Rocksmith+, Simply Guitar, JustinGuitar)
  get verified by the researcher in step 8 before they go in the brief. The hypothesis is that
  none of them pair Hindi rock with an electric-first daily habit app, and none coach the
  learner's own amp knobs. That is unverified so far.

## 5. Voice
- **Dhruv:** plain, warm English. **Call:** honest-teacher tone: say when something is hard and
  how long it usually takes, no hype.

## 6. Testing
- **Dhruv:** he'll go through lessons in weekly batches, but mostly we rely on beta users.

## 7. What the MVP leaves out (Call)
Acoustic track · social features and leaderboards · teacher feedback · native apps · languages
other than English · lead playing beyond a taste of pentatonic box 1 · full chord recognition
for every chord shape (power chords and single notes get listened to; other chords use the
self-check) · payments.

## 8. Curriculum direction (Call, detailed in step 3)
The suggested L0–L5 order mostly holds. Two changes for electric:
- **Power chords come before open chords.** They're easier for sore fingers, sound like rock
  straight away on an electric, and set up the Day 21–30 milestone.
- **Rhythm runs through every level instead of being its own level.** The metronome and palm
  muting start in L1, because timing is what makes a riff sound right.
  Proposed: L0 Setup · L1 First sounds and riffs · L2 Power chords and muting · L3 Open chords
  and strumming · L4 Lead basics · L5 Full songs.

## Next
On Dhruv's OK: steps 2–4 (`docs/product-brief.md`, `docs/curriculum/`, `docs/game-design.md`),
then the next check-in.
