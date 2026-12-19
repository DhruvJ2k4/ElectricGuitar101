# Design concept v2: "Every genre is a world"

Status: in build · 2026-12-19 · Replaces the three flat directions in `directions.md`. Dhruv
rejected those as too bland.
Dhruv's brief: far more beautiful, crazy and cool, *electric*. Backgrounds that aren't flat solid
colours, smarter fonts, a lot more animation. Each genre or playlist and each guitar type gets its own
niche look. Structure follows what experienced guitarists actually use. Works on phone and laptop.

## Core identity (constant across worlds)
- **Base:** deep near-black with a *living* background: slow amp-glow light, film grain, and
  string lines that vibrate when there's sound (input or UI audio). Never a flat fill.
- **Signature motion:** the **vibrating string**, an SVG path with a damped sine that
  plucks on interaction (buttons, success, a node unlocking). One hero moment per screen.
- **Core type:** *Bricolage Grotesque* (characterful variable grotesque) for headings and UI, *JetBrains
  Mono* for numbers (BPM, cents, frets, timers). Genre worlds add their own display face.
- **Rules kept:** no purple gradients, no emoji icons, no cards in cards, no fake stats, AA contrast
  for text, non-colour cues on right/wrong, and `prefers-reduced-motion` swaps motion for fades.

## Genre worlds (a skin each: palette, display font, background, texture, motion)
| World | Genre | Display font | Palette | Living background |
|---|---|---|---|---|
| **Bombay Fuzz** | Hindi rock | Yatra One (Latin + Devanagari) | marigold `#FFB000`, signal red `#FF3B30`, rain cyan `#36E2D8` on `#04161A` | monsoon rain streaks + neon sign flicker |
| **Arena** | Classic rock | Big Shoulders Display | tube orange `#FF7A1A`, house white `#F4EFE6` on `#0B0B0D` | sweeping spotlight beams through haze |
| **Iron** | Metal | Pirata One (blackletter) | steel `#B9C0C8`, blood `#E0202E` on `#060607` | drifting smoke + spark embers |
| **Juke Joint** | Blues | DM Serif Display | smoky amber `#E8A33D`, cream `#F3E6CC` on `#0A1230` | slow smoke + warm bokeh |
| **Fuzz Zine** | Indie / alt | Syne | acid lime `#C6FF00`, hot pink `#FF4FA3` on `#0D0D0D` | drifting riso halftone + glitch slices |

## Guitar-type accents (from onboarding)
S-style: sunburst (amber → red → black) · T-style: butterscotch `#E3B04B` · LP-style: goldtop `#C9A227` ·
Superstrat: neon `#00F0FF` + `#FF2E88`. Used in the avatar, the guitar on the Rig screen, and the progress rings.

## Structure: what experienced guitarists reach for
- **Today** (home): today's lesson, the 5-min option, streak, and a **tool dock** (tuner, metronome, looper)
  always one tap away.
- **Journey:** the map of regions and song stages.
- **Library:** songs grouped as genre playlists, each opening into its world.
- **Lesson player:** big readable tab, **speed trainer** (50–100%), **A/B loop**, count-in, amp settings
  next to the part, keyboard shortcuts for a laptop on a stand.
- **Tuner:** needle mode plus **strobe mode** (what pros prefer), and alternate tunings later.
- **Rig:** the signal chain (guitar → pedals → amp) with real knob behaviour.
- **You:** avatar with your guitar type, badges, minutes played.

Preview: `/design` routes, deployed as a private Vercel preview.
