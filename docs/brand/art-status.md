# Art status

Generated art lives in `public/art/<section>/<file>.webp` (names from `art-prompts.md`, slots in
`app/design/_theme/art.ts`). Originals (PNG/JPG, before conversion) are in the project files under
`art/originals/`.

Conversion: Lanczos resize to 1920 px wide, WebP quality 82. Textures are tiling 256 px WebP with alpha.

| Section | Done | Source | Notes |
|---|---|---|---|
| worlds | 5/5 | Canva AI (bombay-fuzz, arena, iron), Figma AI / Gemini (juke-joint, fuzz-zine) | bombay-fuzz cropped to remove a "MUSIC" sign; arena amps carry fake script badges, check |
| onboarding | 7/7 | Figma AI / Gemini | `tune` shows an acoustic-style headstock |
| guitars | 1/4 + 0/4 controls | Figma AI / Gemini | s-style headstock reads close to a real brand's, review before public use |
| amps | 0/4 | | waiting on credits |
| avatar | 0/16 | | waiting on credits |
| badges | 0/5 + 0/4 tube | | waiting on credits |
| cities | 0/13 | | waiting on credits |
| covers | 0/6 | | waiting on credits |
| metronome | 0 (onboarding `rhythm` doubles for now) | | no slot in art.ts yet |
| textures | grain, grain-soft | drawn in code | use with `mix-blend-mode: overlay`, `background-repeat: repeat` |

Tall (9:16) versions: none yet; the app uses the wide file at every size until they exist.

Commercial use: check Canva's and Figma's AI image terms before the public launch (founder call).
