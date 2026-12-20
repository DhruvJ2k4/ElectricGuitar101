---
status: v3 · Dhruv's two batches applied 2026-12-20 · prices still a proposal until launch
owner: Dhruv (decides) · Claude (research)
workstream: W11
updated: 2026-12-20
---

# Pricing study: India first, then global

**Pricing is Dhruv's call.** Nothing is charged, no payment account is opened and no paid service
is signed up for until he says so. Competitor prices were checked on 2026-12-19 and must be
re-checked before launch. Companion plan for everything before the paywall:
`docs/plans/2026-12-20-pre-paywall-journey.md`.

## The short answer (v2, Dhruv's direction 2026-12-20)

- **Three tiers: Free, Basic, Premium.** Basic is the plan we expect most people to buy: it has
  everything you need to play the whole journey. Premium adds the deep, coach-level feedback.
  Premium is priced so a person looks at it and decides Basic is enough.
- **Prices:** Basic = the old "Balanced" option, Premium = the old "Premium" option.
  - India: Basic **₹1,499 a year** or ₹199 a month · Premium **₹2,499 a year** or ₹299 a month
  - Global: Basic **$59.99 a year** or $9.99 a month · Premium **$79.99 a year** or $12.99 a month
- **Founding members** (first users only): discounts on Basic and Premium only. Basic drops to the old
  "Value" prices; Premium gets a slightly bigger cut. One offer, never stacked. No chain of new offers
  as the user moves between screens.
- **Paywall, two moments (updated 2026-12-20):** a **first offer** right after the first win, which is
  the end of Lesson 1 or the end of the no-guitar taster for people arriving from Instagram or Twitter.
  It can be closed. The **hard paywall** stays at the end of Chapter 2 (about day 8). Three Library
  songs stay free to try at any time.
- **Annual first:** a Yearly / Monthly toggle that opens on Yearly and shows the monthly cost of each
  so the saving is obvious. Monthly is one tap away and its yearly cost is shown honestly.
- **Yearly = one-time pass, monthly = auto-pay.** Yearly is a one-time payment that ends unless the
  learner buys again (in India, the **one-time yearly UPI pass**). Monthly renews by itself (UPI
  AutoPay in India, card subscription elsewhere) and can be cancelled any time.
- **Survey:** runs once there's a showable MVP. Claude will say when it's ready.

## 1. What competitors charge

Checked 2026-12-19. Store prices change often and vary by country.

| App | Model | Monthly | Yearly | India price | Notes |
|---|---|---|---|---|---|
| Fender Play | Subscription, 7-day trial | $9.99 | $89.99 | Not listed in INR | Video-first; annual gets 10% off Fender gear |
| Yousician (1 instrument) | Freemium + subscription | $14.99 web / $19.99 in app | $89.99 web / $119.99 in app | **₹349 / month, ₹2,049 / year** (App Store) | Listening feedback; 7-day trial on yearly |
| Yousician Premium+ | All instruments | $29.99 | $139.99 | ₹489 / month, ₹2,899 / year | Licensed songs |
| Simply Guitar | Subscription, 14-day trial | $19.99 | $119.99 | Varies | Quarterly $29.99 too |
| JustinGuitar app | Freemium (lessons free on web) | $8.99 to $19.99 | $64.99 to $129.99 | Varies | Several SKUs live at once |
| Guitar Tricks | Freemium (24 free lessons) | $29.95 | Saves $60 vs monthly | No | Big video library |
| Duolingo Super | Freemium, habit game | $7.99 | $95.99 | **₹4,199 / year** | Our habit benchmark |
| Spotify Premium (India) | Freemium | – | – | **₹139 / month**, student ₹69 | Price cut 30% in May 2026 |
| Indian guitar classes | Human teacher | – | – | **₹1,400–2,500 / month** group, ₹3,000–5,000 1:1 online | Artium's 2026 price guide |

What this tells us:

- **Global band:** guitar apps sit at $9.99 to $19.99 a month and $65 to $120 a year. RevenueCat's
  2026 report puts the Education category median at **$9.99 a month and $44.99 a year**, the
  highest of all categories, with **59 to 66% of buyers choosing yearly**.
- **India band:** the only guitar app with real INR pricing found is Yousician at ₹349 a month and
  ₹2,049 a year. Spotify (₹139) and Duolingo (₹4,199 a year, about ₹350 a month) set what an
  Indian user feels a "normal app" costs. A single month of group guitar class costs about what
  we'd charge for a year.
- **Fender's own survey** (3,483 people, reported by Paddle) found willingness to pay above $13 a
  month in younger groups, and lower for blues, funk and country than for rock and pop.

## 2. Purchasing power

- Market rate: about **₹92 per US dollar** (17 Dec 2026).
- World Bank PPP factor for India: **₹20.4 per international dollar** (2025). So Indian prices for
  the same basket are about **22% of US prices**.
- A pure PPP copy of $59.99 a year is about ₹1,200. Our India yearly of ₹1,499 is about **27% of the
  US price**, a little above PPP. That is deliberate: an electric guitar plus amp costs
  ₹12,000 or more, so our buyers skew above the median income, and ₹1,499 still reads as "less
  than one month of classes".
- Suggested regional tiers (set in the payment tool, not in the app):
  - **Tier 1** (US, UK, EU, Canada, Australia, Gulf, Singapore): $9.99 / $59.99
  - **Tier 2** (Eastern Europe, Latin America, Southeast Asia, South Africa): about 50% of Tier 1
  - **Tier 3** (India, Pakistan, Bangladesh, Nepal, Sri Lanka, much of Africa): India prices in local
    currency or USD equivalent

## 3. Tiers and prices

### What each tier gets

The rule Dhruv set: Free has clear limits; Basic has most of what you need to play the game but not
100%; Premium holds the feedback-heavy, compute-heavy features. Basic must look like the
sensible choice next to Premium.

| | Free | **Basic** | Premium |
|---|---|---|---|
| Journey | Onboarding + Chapters 1–2 (Bedroom), ending in the first song | **All chapters** (13 now, more later) | All chapters |
| Library songs | **3 free songs**, any time | **All songs** as mini-courses | All songs |
| Song tiers | Slow and Steady | **Slow, Steady, Stage** | Slow, Steady, Stage |
| Listening feedback | Full Premium feedback during Chapters 1–2 (see note) | **Core feedback:** right note, in time, pass or retry, one clear tip | **Coach feedback:** note-by-note replay of pitch and timing, "what slipped" with a drill made for it |
| Your takes | – | Best take of each song kept on device | **Take history**: compare this week's take with last month's |
| Rig coaching | Setup guide, first clean tone | **Tone presets** for every cleared song | **Tone match:** listens to your amp and says which knob to turn |
| Side quests | One a day, from free content | **One a day + shuffle** | One a day + shuffle + extra tier-push quests |
| Badges, streaks, reveal cards | Yes | **Yes** | Yes |
| Practice stats | This week | **This week + streak history** | Full history and progress charts |
| Genre and guitar themes | Default theme | **Theme of each genre you play** | All themes, any time |
| Tuner, metronome, no-mic self-check | Yes, forever | Yes | Yes |

**Note on Free feedback:** the first two chapters decide what people think of the brand (Dhruv's
words), so free learners get the full Premium feedback there. After the paywall they pick the level
they want to keep. This also lets them feel the difference instead of reading about it.

**Why Premium holds these features:** note-by-note replay, take history and tone match are the
most expensive to build and run, and they're "nice to have" for most beginners. Everything needed
to learn and finish songs is in Basic, so a person who isn't sure picks Basic and doesn't feel
short-changed.

### Prices

| | Basic yearly | Basic monthly | Premium yearly | Premium monthly |
|---|---|---|---|---|
| India | **₹1,499** (₹125 a month) | ₹199 | **₹2,499** (₹208 a month) | ₹299 |
| Global (Tier 1) | **$59.99** ($5 a month) | $9.99 | **$79.99** ($6.67 a month) | $12.99 |
| Yearly saves vs 12 × monthly | India 37% · global 50% | | India 30% · global 49% | |

Tier 2 countries pay about half of Tier 1; Tier 3 pays India prices (section 2).

### Founding-member prices (first users only)

Basic gets the old "Value" prices. Premium is cut a little deeper, so a founder who wants the
best version has a reason to take it.

| | Basic yearly | Basic monthly | Premium yearly | Premium monthly |
|---|---|---|---|---|
| India | **₹999** (−33%) | ₹149 (−25%) | **₹1,599** (−36%) | ₹189 (−37%) |
| Global | **$44.99** (−25%) | $7.99 (−20%) | **$49.99** (−38%) | $8.99 (−31%) |

Rules for the founding offer:
- One line on the paywall screen ("Founding member price for our first learners"), the same line
  on every paywall moment while seats last. It's a status, not a timed deal.
  How many seats and the exact wording are marketing, Dhruv's call.
- No timers, no "only today", no new discount if the user closes the paywall or goes back.
- A founder who buys again (renews the pass) keeps the founding price, as long as the gap
  between passes is under 30 days.

## 4. The paywall: a first offer early, the hard wall at Chapter 2

Dhruv (2026-12-20): most users will arrive from a link on Instagram or Twitter in a spare minute.
Paying should be possible at the peak of that first impression, even before they pick up a guitar,
because busy people drop off over 8 days. So there are two paywall moments, and both come straight
after a win.

| Moment | Who sees it | When | Can they skip it? |
|---|---|---|---|
| **First offer** | Everyone | End of the **no-guitar taster** (link visitors), or end of **Lesson 1** (guitar in hand), after the celebration | Yes, "Keep going free" |
| **Placed learners' offer** | Intermediate or advanced, after placement | After they pick a song from the Library and play their walkthrough of it | Yes |
| **Hard paywall** | Free learners who kept going | End of the Chapter 2 song, about day 8 | No: paid chapters and songs need a plan |

The first offer uses the same screen as the hard paywall, same prices, same founding line. It never
comes back as a pop-up: after it's closed, the next time anyone sees prices is when they tap
something locked or reach the hard paywall.

### 4b. Between the first offer and the hard paywall: build intent, don't nag
Dhruv (2026-12-20): after Lesson 1, keep prompting for the full plan by showing how much is left
free and how much more there is. Done in the screens people already use, never as pop-ups:
- **Free meter** on the journey map and Today: "Free: 4 lessons and 1 song left", counting down.
- **Locked chapters show what's inside**: song poster, Gain dial, the tone preset you'd unlock, with
  a small "Basic" label. Tapping one opens the paywall (that's the user's own tap).
- **Premium moments named once**: when free learners use note-by-note replay or tone match in
  Chapters 1–2, the reveal card says once "This is Premium feedback. Basic keeps the core
  feedback."
- **Song day before the wall** (Ch 2) shows the Garage poster and the 12 songs ahead.
- Limits: one of these per session at most, no countdown timers, no extra discounts.

### The no-guitar taster (link visitors)
About 2 minutes, phone in hand, no guitar, no mic, no sign-in:
1. "Hear what you'll play this week": the Chapter 1 riff with the band, in the learner's pick of
   Western or Hindi.
2. **Play it on the screen**: tap the riff on a live, accurate fretboard in time with the band, with a
   bit of crunch. Our timing feedback reacts to the taps ("2 early, the rest on the beat").
3. One screen of the journey: Bedroom to Stage, the 3 free songs, the boss song.
4. The first offer, with "Start free with your guitar" as the other choice.
Taster progress carries into onboarding if they sign up.

### Layout (mobile first; same order on laptop)
1. One line about the win just earned ("You just played the Seven Nation Army riff. 12 more songs
   to go.").
2. **Yearly | Monthly** toggle, opens on **Yearly**.
3. Two plan cards (stacked on narrow phones, Basic first):
   - **Basic**, marked "Recommended". Big number: **₹1,499 / year**. Small: "₹125 a month". Pill: "Save 37%".
   - **Premium**. ₹2,499 / year, "₹208 a month", three lines on what it adds.
   - Founding price, if it applies: regular price struck through beside it.
4. One button following the selected card: "Get Basic for a year".
5. Small text under Yearly: "One-time payment. No auto-debit." Under Monthly: "Renews monthly by
   UPI AutoPay or card. Cancel any time."
6. A quiet "Keep playing free" link (not on the hard paywall, where it reads "Back to free songs").

### What the Monthly toggle shows
- "₹199 / month" big, and under it "₹2,388 a year if you keep going · Yearly is ₹889 cheaper".
- The push to yearly comes from the default and the honest numbers, not from tricks.

### Things we don't do
Pre-ticked add-ons, fake "most popular" counts, countdown timers, a second discount on exit,
repeat pop-ups, cancel flows that hide the button, or charging for streak repair (also banned in
`docs/game-design.md`).

## 5. Free vs paid line

| Free forever | Basic and Premium |
|---|---|
| Onboarding, Chapters 1–2 and the first song | All chapters after Chapter 2 |
| 3 Library songs to try any time (see the journey plan) | All Library songs as mini-courses |
| Tuner, metronome, rig setup guide, no-mic self-check | Feedback level by tier (section 3) |
| Daily side quest from free content, streaks | Themes, stats, tone presets by tier |
| Every badge and all progress already earned | |

- A pass that runs out never deletes progress, badges or takes. The learner drops back to Free and
  can pick up where they left off when they buy again.
- Yearly pass: reminder in-app and by email/push at 7 days and 1 day before it ends, then a 7-day
  grace period where paid chapters stay open. Monthly: the bank's pre-debit notice, plus our own
  reminder before each renewal and a one-tap cancel in Settings.
- **No free trial** (Dhruv, 2026-12-20). The free chapters, with full Premium feedback, are the trial.

## 6. Payments: yearly one-time, monthly auto-pay

Dhruv's call (2026-12-20): **yearly is a one-time payment** (many people don't want auto-debit),
**monthly renews automatically**. Yearly is shown first everywhere.

**Sell on the web, not through app stores.** We're a PWA, so checkout happens on our own site.
App stores take 15 to 30% (Google is moving to a 10% subscription fee, but India gets it only by
September 2027).

**India**
- **Yearly: one-time UPI pass.** Pay once from any UPI app or QR, no mandate. Cards and net banking
  as a fallback.
- **Monthly: UPI AutoPay.** Mandates up to ₹15,000 renew with no extra approval, and the bank sends
  a notice 24 hours before each debit (Razorpay docs). Cards on e-mandate as a backup; many card
  auto-debits have failed since RBI's 2021 rules, so UPI comes first.
- Gateways to compare near launch: Razorpay, Cashfree, PhonePe PG (all do both one-time UPI and
  AutoPay).

**Rest of the world**
- A **merchant of record** (Paddle, Lemon Squeezy or Dodo Payments) for both the one-time yearly
  pass and the monthly subscription. They are the legal seller and handle VAT and sales tax. About
  5% + 50¢ a sale, so about $3.50 on a $59.99 pass and about $1 a month on $9.99.

**Making up for one-time yearly passes:** clear reminders before expiry, one-tap renew that
remembers the plan, founders keep their price if they renew within 30 days, and the grace period.
No extra discounts to win people back.

**Refunds:** an early paywall means some people pay before they've played much. A clear refund
rule protects trust. Dhruv's call; see question 2 below.

**Before charging anything** Dhruv needs a business setup (sole proprietor or company, bank
account, GST registration if required) and a chartered accountant's view on GST for digital
services and exports. This doc doesn't give tax advice.

## 7. Price survey (after the MVP)

Dhruv will run this once there's a showable MVP (the no-guitar taster, onboarding, Chapters 1–2,
the 3 free songs and a paywall screen that doesn't charge). Claude tells him when that build is ready. Questions are in
the user's currency, sent after a person has used the app for at least 7 days.

1. At what price for a year would this app be **so cheap** that you'd doubt its quality?
2. At what yearly price would it be **a bargain**?
3. At what yearly price would it start to feel **expensive**, but you'd still consider it?
4. At what yearly price would it be **too expensive** to consider?
5. Looking at Basic and Premium, which would you pick, and why? (Basic / Premium / neither)
6. How would you feel if you could no longer use this app? (Very / somewhat / not disappointed)
7. What do you use now to learn guitar, and do you pay for it?

Reading it: the band between where "too cheap" crosses "expensive" and where "bargain" crosses
"too expensive" is acceptable. Pick inside it, leaning to the upper half if 40% or more say "very
disappointed". Question 5 checks that Basic is the natural pick; if most pick Premium, Basic is
too thin. About 50 answers per market before reading much into it.

## 8. Decisions log

**2026-12-20 (Dhruv), first batch:** three tiers Free/Basic/Premium · Basic = Balanced prices, Premium
= Premium prices · founding discounts on Basic and Premium only (Basic ≈ Value prices, Premium cut
a bit more) · no escalating offers · Yearly/Monthly toggle defaulting to Yearly · paywall at end of
Chapter 2 · 3 free Library songs · one-time yearly UPI pass in India · survey after MVP · focus next on
the pre-paywall journey.

**2026-12-20 (Dhruv), second batch:** free songs = one-string Smoke on the Water, Saadda Haq intro,
Iron Man · free learners get full Premium feedback in Chapters 1–2 · no 7-day trial · India gets
monthly and yearly, yearly first · **monthly is auto-pay, yearly one-time** · placed learners pick a
Library song, get walked through it, then see the offer · "sore fingers" button yes · **an earlier
first offer** (after Lesson 1, or after a no-guitar taster for link visitors) to catch intent while
it's high.

**2026-12-20 (Dhruv), third batch:** the first offer can be closed; the hard paywall stays at the end
of Chapter 2 · yearly pass: **full refund within 7 days, no questions** · founding price on **every
paywall while seats last**. Dhruv also wants the free stretch after Lesson 1 to keep building the
wish to buy: show how much is left free and how much more the full plan has (section 4b).

## Sources

- Fender Play prices: [subger.com](https://subger.com/en/service/fender-play), [Paddle analysis](https://www.paddle.com/blog/fender-play-pricing)
- Yousician: [Guitar Chalk, updated 2026-12-16](https://www.guitarchalk.com/yousician-cost/), [India App Store](https://apps.apple.com/in/app/id959883039)
- Simply Guitar: [Guitar Chalk, updated 2026-12-10](https://www.guitarchalk.com/simply-guitar-cost/)
- JustinGuitar: [US App Store](https://apps.apple.com/US/app/id1176125504)
- Guitar Tricks: [pricing page](https://GuitarTricks.com/pricing)
- Duolingo India vs US: [BizzBuzz, Nov 2025](https://www.bizzbuzz.news/international/how-super-duolingo-prices-vary-globally-1377749)
- Spotify India: [Business Today, May 2026](https://www.businesstoday.in/technology/story/spotify-cuts-subscription-prices-in-india-discontinues-premium-lite-531507-2026-05-14)
- Guitar class costs in India: [Artium Academy](https://artiumacademy.com/blogs/how-much-do-music-classes-cost-in-india/)
- Education benchmarks: [RevenueCat State of Subscription Apps 2026, Education](https://www.revenuecat.com/state-of-subscription-apps-2026-education)
- USD/INR: [InvestingCube, 17 Dec 2026](https://www.investingcube.com/cryptocurrency/usd-inr-forecast-rupee-pulls-back-from-96-78-peak-to-92-15/)
- India PPP factor: [World Bank via historysaid.com](https://historysaid.com/india/ppp-conversion-factor/2025)
- UPI AutoPay rules: [Razorpay docs](https://razorpay.com/docs/payments/recurring-payments/upi/faqs)
- Indian subscription behaviour: [Razorpay Rize](https://rizevault.razorpay.com/p/the-psychology-of-subscriptions-in)
- Google Play fee changes: [Android Developers Blog, Mar 2026](https://android-developers.googleblog.com/2026/03/a-new-era-for-choice-and-openness.html)
- Merchant of record fees: [Dodo Payments on Paddle fees](https://dodopayments.com/blogs/paddle-fees-explained), [Checkout Page on Dodo](https://checkoutpage.com/blog/dodo-payments-pricing)
