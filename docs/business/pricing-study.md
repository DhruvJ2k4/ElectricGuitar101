---
status: draft
owner: Dhruv (decides) · Claude (research)
workstream: W11
updated: 2026-12-19
---

# Pricing study: India first, then global

**Pricing is Dhruv's call.** This doc proposes options only. Nothing is charged, no payment account
is opened and no paid service is signed up for until he decides. Prices below are research
inputs, checked on 2026-12-19, and must be re-checked before launch.

## The short answer

- **Model:** freemium subscription. Free forever: tuner, metronome, the whole of Phase 1 Chapter 1
  and the daily 5-minute session. The paywall appears **after the learner plays their first song**
  (end of Chapter 2, around day 10 to 14), never in the middle of a lesson.
- **Plans:** monthly and yearly, with yearly shown first. No weekly plan. One optional
  "founding member" price for the first beta cohort.
- **Recommended price (Option B):** India **₹199 a month or ₹1,499 a year**. Global **$9.99 a
  month or $59.99 a year**. Other lower-income countries get the India-style tier.
- **Trial:** a 7-day full-access trial offered at the paywall, not at sign-up.
- **Payments:** sell on the web (it's a PWA), so no app-store cut. India through a local gateway
  with **UPI AutoPay** plus cards. Rest of the world through a merchant of record that handles
  VAT and sales tax.
- **Before launch:** run the price survey (below) on beta users and adjust within the band.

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

## 3. Three price options

All three use the same model (free start, paywall after first song, yearly shown first).

| | A. Value | **B. Balanced (recommended)** | C. Premium |
|---|---|---|---|
| India monthly | ₹149 | **₹199** | ₹299 |
| India yearly | ₹999 (₹83 / month) | **₹1,499 (₹125 / month)** | ₹2,499 (₹208 / month) |
| Global monthly | $7.99 | **$9.99** | $12.99 |
| Global yearly | $44.99 | **$59.99** | $79.99 |
| vs Yousician India yearly (₹2,049) | 51% cheaper | **27% cheaper** | 22% dearer |
| vs Fender Play yearly ($89.99) | 50% cheaper | **33% cheaper** | 11% cheaper |
| Best when | Growth matters more than revenue; Instagram-driven India launch | Fair, clearly below big brands, still room for promos | Listening feedback proves clearly better than rivals |
| Risk | Hard to raise later; feels "cheap" next to a premium design | Needs the survey to confirm | Slower conversion in India |

**Why B:** it undercuts every guitar app we found in both markets without looking cut-price, it
matches the Education median for yearly price globally, and it leaves room for a 30 to 40%
festival discount (Diwali, New Year) that still stays above Option A.

**Founding member (optional):** first beta cohort gets ₹999 a year / $39.99 a year, locked for as
long as they stay subscribed. Rewards early users and gives us real conversion data. Not a
lifetime deal: lifetime plans cap revenue from our most loyal users and are hard to undo.

## 4. Free vs paid line

The app exists to stop people quitting in the first months (see product brief). So the free part
must cover the hardest early stretch, and the paywall must come after a real win.

| Free forever | Paid |
|---|---|
| Tuner, metronome, rig setup guide | All chapters after Chapter 2 |
| Phase 1 Chapter 1 and 2 (first song) | All songs as mini-courses |
| Daily 5-minute session and streaks | Full listening feedback beyond the free chapters |
| Badges earned in free chapters | Genre and guitar-type themes, extra side quests |
| Self-check path (no mic) for free lessons | Practice stats and history |

Rules (match `docs/game-design.md`, which bans paywalled streak repair, gems and loot boxes):

- Never cut a lesson in half with a paywall. The paywall shows at a chapter boundary only.
- Never charge to repair a streak, buy hearts or skip waiting.
- A lapsed subscriber keeps their progress, badges and the free features, forever.
- Show the price before the trial starts and send a reminder 2 days before the first charge.
  (UPI AutoPay already sends a pre-debit notice 24 hours before each charge.)

**Trial:** 7 days full access, offered at the paywall. RevenueCat 2026 says half of Education
trials are 5 to 9 days, and Education users take longer to decide, so a short trial after a
proven win beats a long one at sign-up.

## 5. Payments

**Sell on the web, not through app stores.** We're a PWA, so checkout happens on our own site.
App stores take 15 to 30% (Google is moving subscriptions to a 10% fee, but its rollout reaches
India only by September 2027). If we ever ship a Play Store wrapper, its billing rules apply
there.

**India**

- **UPI AutoPay** is the default for subscriptions in India. Mandates up to ₹15,000 renew with no
  extra approval, and the customer gets a notice 24 hours before each debit (Razorpay docs). Our
  prices are far below the cap.
- Cards on e-mandate as a second option. Many card auto-debits failed after RBI's 2021 rules, which
  is why Indian apps moved to UPI and to quarterly or yearly plans.
- Gateways to compare: Razorpay, Cashfree, PhonePe PG (all support UPI AutoPay; Stripe also
  documents UPI AutoPay). Pick on fees and setup effort when we're near launch.
- Indian buyers prefer a single upfront payment to a small monthly one, so show the yearly plan
  first and consider a **non-renewing yearly pass** (pay once by UPI, no mandate) for people who
  don't want auto-debit.

**Rest of the world**

- Use a **merchant of record** (Paddle, Lemon Squeezy or Dodo Payments). They become the legal
  seller and handle VAT, GST and US sales tax in every country, which a one-person company
  can't. Cost is about 5% + 50¢ per sale (Paddle, Lemon Squeezy); Dodo quotes 4% + 40¢ plus
  extras. On a $59.99 yearly that is about $3.50.
- Alternative: Razorpay International or Stripe India for cards abroad, but then we file foreign
  taxes ourselves. Not recommended at our size.

**Before charging anything** Dhruv will need a business setup (sole proprietor or company, bank
account, GST registration if required) and a chartered accountant's view on GST for digital
services and export of services. This doc doesn't give tax advice.

## 6. Price survey for beta users

Van Westendorp price questions plus the "how disappointed" question. Send after a beta user has
used the app for at least 7 days. Ask in the user's currency.

1. At what monthly price would this app be **so cheap** that you'd doubt its quality?
2. At what monthly price would it be **a bargain**, a great buy for the money?
3. At what monthly price would it start to feel **expensive**, but you'd still consider it?
4. At what monthly price would it be **too expensive** to consider?
5. Would you rather pay monthly, pay once for a year, or pay once for a year without auto-renew?
6. How would you feel if you could no longer use this app? (Very disappointed / Somewhat
   disappointed / Not disappointed)
7. What do you use now to learn guitar, and do you pay for it? (Free YouTube / paid app, which one
   / classes / nothing)

How we read it: the range between where the "too cheap" and "expensive" lines cross and where
"bargain" and "too expensive" cross is the acceptable band. We pick inside it, leaning to the
upper half if 40% or more say "very disappointed". We need about 50 answers per market before
the result means much.

## 7. Questions for Dhruv (★ = Claude's pick)

1. Which price option? **A** value · **★ B** balanced · **C** premium
2. Where does the paywall go? Day 1 with trial · **★ after first song (end of Chapter 2)** · after
   Phase 1 (about week 6)
3. Plans offered? Monthly only · **★ monthly + yearly (yearly first)** · add a lifetime plan
4. Founding-member price for the first beta cohort? **★ yes, ₹999 / $39.99 a year, locked** · no
5. Non-renewing yearly pass by UPI for India? **★ yes** · no, auto-renew only
6. When to run the price survey? **★ beta week 2** · before beta, with a landing page · after launch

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
