# Art status

Generated art lives in `public/art/<section>/<file>.webp` (names from `art-prompts.md`, slots in
`app/design/_theme/art.ts`). Originals (PNG/JPG, before conversion) are in the project files under
`art/originals/`.

Conversion: Lanczos resize to 1920 px wide, WebP quality 82. Textures are tiling 256 px WebP with alpha.

| Section | Done | Source | Notes |
|---|---|---|---|
| worlds | 5/5 | Canva AI (bombay-fuzz, arena, iron), Figma AI / Gemini (juke-joint, fuzz-zine) | bombay-fuzz cropped to remove a "MUSIC" sign; arena amps carry fake script badges, check |
| onboarding | 7/7 | Figma AI / Gemini | `tune` shows an acoustic-style headstock |
| guitars | 4/4 + 0/4 controls | Figma AI / Gemini | headstocks on s-style, t-style and lp-style read close to real brands' shapes, review before public use |
| amps | 4/4 | Figma AI / Gemini | tube-combo has a small made-up script mark on the panel, retouch or regenerate |
| avatar | 0/16 | | daily Figma run (about 10 a day) |
| badges | 5/5 + 4/4 tube | Figma AI / Gemini | tube set in `badges/tube/` (no slot in art.ts yet); t4/t5 and tube made in the realistic style |
| cities | 24/24 | Pexels real photos (see art-sources.md) | replaced the AI city scenes |
| covers | 0/6 | | daily Figma run (about 10 a day) |
| metronome | 0 (onboarding `rhythm` doubles for now) | | no slot in art.ts yet |
| textures | grain, grain-soft | drawn in code | use with `mix-blend-mode: overlay`, `background-repeat: repeat` |

Tall (9:16) versions: none yet; the app uses the wide file at every size until they exist.

Commercial use: check Canva's and Figma's AI image terms before the public launch (founder call).

Style change 2026-12-20 (Dhruv): from day 2 on, prompts use a plainer, realistic documentary look instead of the cinematic block. All AI art is a placeholder until Dhruv's own photos arrive.

Source change 2026-12-21 (Dhruv): stop AI generation; use real free-licence photos (Pexels), logged in `art-sources.md`.
