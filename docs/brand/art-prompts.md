# Art prompts (cinematic photo-real)

For Dhruv to run on a free image tool. Save results as `.webp` to `public/art/<section>/<file>.webp`
using the file names given. They appear in the app on the next reload (dev) or deploy, no code changes:
every slot is listed in `app/design/_theme/art.ts` and falls back to the drawn version while a file is missing.

File names: wide or square art is `<file>.webp`; the 9:16 phone version of a wide scene is `<file>-tall.webp`
(optional). Rig close-ups are `<guitar-file>-controls.webp`. Avatars are `<outfit>-<guitar type>.webp`,
for example `street-hoodie-s-style.webp` (guitar types: `s-style`, `t-style`, `lp-style`, `superstrat`).

## Where to run them (free tiers, check limits on the day)
1. **Google Gemini app** (Nano Banana image model): free daily allowance, strongest photo-real and
   consistency. Best for guitars, amps and badges.
2. **Microsoft Designer / Bing Image Creator**: free, good for wide scenes.
3. **Leonardo.ai**: free daily credits, has a 9:16 / 16:9 picker and "transparent background".
Before using any image in the public app, check that tool's terms for **commercial use**. That's a founder call.

## Rules for every prompt
- Paste the **style block** at the end of every prompt.
- **No real logos, brand names, headstock shapes of real brands, album-cover copies or real
  artists' faces.** We *imply* a scene or era; we don't copy it.
- Make each image twice: **16:9** (laptop) and **9:16** (phone), unless it says otherwise.
- If a tool adds text or letters, regenerate. Our UI adds all text.

**Style block:**
> cinematic photograph, shot on 35mm film, anamorphic lens, shallow depth of field, moody low-key
> lighting, subtle film grain, light leaks, rich blacks, high dynamic range, no text, no logos, no
> watermark

---

## 1. Genre worlds (backgrounds behind playlists) · `art/worlds/`
Leave darker negative space on the left third for text.
1. `bombay-fuzz`: "A rain-soaked Mumbai street at night during the monsoon, a flickering marigold-yellow neon sign shaped like a guitar pick with a lightning bolt glowing above a shuttered music shop, puddles reflecting orange and cyan light, tangled overhead wires, mist, no people, [style block]"
2. `arena`: "An empty stadium rock stage seen from the crowd barrier, haze filling the air, warm tube-orange spotlight beams cutting through the smoke, silhouettes of amp stacks on stage, a single microphone stand centre stage, [style block]"
3. `iron`: "A dark industrial warehouse stage, drifting smoke, glowing embers floating in the air, cold steel-grey light with a single blood-red backlight, chains and a battered amplifier stack in silhouette, [style block]"
4. `juke-joint`: "Inside a small wooden blues bar late at night, smoky air, warm amber bulbs out of focus as soft bokeh, deep midnight-blue shadows, a worn wooden chair and a resting electric guitar near a tiny old amp, [style block]"
5. `fuzz-zine`: "A cluttered teenage bedroom rehearsal space at night, posters with abstract shapes only, a fuzz pedal glowing acid-lime on the floor, hot-pink LED strip light, risograph-print texture overlay, slightly chaotic, [style block]"

## 2. Playlist and song covers (square 1:1) · `art/covers/`
These *imply* a mood or era without copying any artwork.
1. `cover-film-rock`: "A lone young guitarist on a misty Himalayan hillside at dawn, back to the camera, electric guitar slung low, prayer flags in the wind, epic and rebellious mood, [style block]"
2. `cover-stadium-chant`: "A packed concert crowd from behind with hands raised, red and white stage light, one stomping bass-drum silhouette, raw and stark, [style block]"
3. `cover-riff-classic`: "Smoke drifting across a lake at night with a lit stage on the far shore, orange fire reflections on the water, 1970s colour grade, [style block]"
4. `cover-desert-strum`: "An empty desert highway at golden hour, a lone guitar case on the roadside, heat haze, 1970s colour grade, [style block]"
5. `cover-original-monsoon-riff`: "Close-up of fingertips pressing a guitar string at the 5th fret, raindrops on the fretboard, marigold light, [style block]"
6. `cover-boss-song`: "A guitarist silhouetted against a wall of white stage light, arms raised holding the guitar overhead, crowd haze, triumphant, [style block]"

## 3. Guitars (onboarding picker + Rig) · `art/guitars/`
Same camera for all four so they line up: "front view, perfectly centred, full guitar visible, studio
product shot, soft rim light, pure black background, generic headstock with no logo, original design".
1. `s-style-sunburst`: "A double-cutaway solid-body electric guitar with three single-coil pickups, five-way selector, white pickguard, three-tone sunburst finish, maple neck, …"
2. `t-style-butterscotch`: "A single-cutaway slab-body electric guitar with two single-coil pickups, a chrome control plate with two knobs and a three-way switch, butterscotch blonde finish, black pickguard, …"
3. `lp-style-goldtop`: "A single-cutaway carved-top electric guitar with two humbucker pickups, four knobs and a three-way toggle, metallic gold top finish, cream binding, …"
4. `superstrat-neon`: "A pointed double-cutaway shred electric guitar with two humbuckers, a locking tremolo, a slim neck with extra frets, satin black body with a neon cyan-to-pink edge glow, …"
Extra (for the Rig close-ups): the same four, "top-down close-up of the pickups, selector and knobs only".

## 4. Amps (onboarding picker + Rig) · `art/amps/`
Same camera: "three-quarter front view, studio product shot, dark background, soft rim light, generic
original design, no brand logo".
1. `practice-amp`: "A small 10-to-20-watt practice combo amp with a black textured covering, a silver grille cloth and a simple row of knobs, …"
2. `modelling-amp`: "A modern digital modelling combo amp with a small screen, a preset knob and glowing LED ring, …"
3. `headphone-rig`: "A compact multi-effects pedal with a small screen connected to studio headphones on a wooden desk, …"
4. `tube-combo`: "A vintage-style tube combo amp with cream covering, an oxblood grille, chicken-head knobs and a glowing red pilot light, …"

## 5. Avatar (silhouette style, no faces) · `art/avatar/`
Backlit, rim-lit, face in shadow: photo-real but never uncanny, and easy to swap the guitar.
"A guitarist standing on a dark stage, strong backlight and rim light outlining the body, face
completely in shadow, holding [GUITAR FROM SECTION 3], [OUTFIT], full body, 3:4 portrait, [style block]"
Make 4 outfits × the 4 guitars: `street-hoodie`, `leather-jacket`, `kurta-and-boots`, `stage-shirt`.

## 6. Badges = guitar picks, basic → premium · `art/badges/`
Every badge is a pick; the material shows its tier. "A single guitar pick floating, centred, macro
product shot, pure black background, soft reflections, [MATERIAL], 1:1, [style block]"
| Tier | File | MATERIAL |
|---|---|---|
| 1 Common | `pick-t1-celluloid` | "glossy tortoiseshell celluloid with a tiny worn edge" |
| 2 Uncommon | `pick-t2-wood` | "polished dark rosewood with a visible grain" |
| 3 Rare | `pick-t3-stone` | "carved black obsidian with sharp polished bevels" |
| 4 Epic | `pick-t4-metal` | "brushed titanium with an engraved lightning bolt and a blue heat-tint edge" |
| 5 Legendary | `pick-t5-tube` | "clear glass with a glowing orange vacuum-tube filament inside, emitting warm light" |
Genre variants (later): the same tiers with a marigold (Bombay Fuzz), blood-red (Iron) or amber (Juke Joint) accent.
Make tiers 1–4 **blank** (no symbol on the face): the app engraves each badge's emblem onto them with live
lighting, so one image per tier serves every badge. Make each one also **tilted 30° to the left** so the tin can
show depth.

### 6a. Tube tier, bespoke (4 images, 1:1) · `art/badges/tube/`
Base for all four: "A single guitar pick made of clear thick glass, floating, centred, macro product shot, pure
black background, a glowing orange vacuum-tube filament suspended inside the glass, warm light refracting through
the bevelled edges, [SCENE], 1:1, [style block]"

<a id="tube-full-stage"></a>
1. `tube-full-stage`: SCENE = "inside the glass, a tiny silhouette of a guitarist on a stage, guitar raised overhead with both hands, lit from behind by the filament as if by stage lights, faint haze inside the glass"

<a id="tube-encore"></a>
2. `tube-encore`: SCENE = "the filament burning white-hot at its core, tiny sparks and embers drifting upward inside the glass, a faint ring of light around the pick like a spotlight"

<a id="tube-year-of-strings"></a>
3. `tube-year-of-strings`: SCENE = "twelve small separate filaments arranged in a circle inside the glass like a clock face, all glowing warm orange, soft light pooling at the centre"

<a id="tube-world-tour"></a>
4. `tube-world-tour`: SCENE = "five tiny glowing symbols orbiting the filament inside the glass: a raindrop, a light bulb, an anvil, a spotlight beam and a starburst, each glowing a different colour (marigold, amber, red, orange, acid lime)"

If a tool draws the silhouette with a real guitar's headstock or adds letters, regenerate.

## 7. Onboarding backgrounds (9:16 and 16:9) · `art/onboarding/`
1. `welcome`: "A guitar leaning against an amp in a dark room, the amp's pilot light glowing, a phone lighting up beside it, [style block]"
2. `guitar-pick`: "Four electric guitars on stands in a dark showroom, each in a soft pool of light, [style block]"
3. `amp-pick`: "A row of different amplifiers in a dark rehearsal room, pilot lights glowing, [style block]"
4. `listen`: "A phone on a stand in front of a small amp, an audio waveform reflected in its glass, [style block]"
5. `tune`: "Macro shot of a guitar tuning peg turning, a string catching light, [style block]"
6. `rhythm`: "A quiet practice corner at night, a guitar on a stand beside a small amp, warm lamp light pooling in soft rings on a wooden floor, the rest of the room in shadow, still and calm (no metronome: the real one is drawn on the step), [style block]"
7. `ready`: "A stage door opening onto bright light, haze, [style block]"

## 8. Journey cities (tour route stops) · `art/cities/`
Two routes on the journey map (Dhruv, 2026-12-19): the **Western route** and the **Hindi route**. One scene per stop,
shown in the stop's circle and at the top of its sheet; the map crossfades between routes. Cities follow the chapter
songs in the song-picks Summary table (batch S1). Ch 6–7 have no Hindi pick yet, so the Hindi route reuses the Western
scene (no extra image). Delhi and Mumbai appear more than once, as different neighbourhoods.

Rules for this section, on top of the style block:
- **Cinematic photo-real, night or dusk.** No daylight scenes.
- **No text, letters, signs you can read, logos or brand names.** Regenerate if any appear.
- **No recognisable copyrighted artwork**: no album covers, film posters or stills, band photos, or famous
  photographs recreated. Imply the era and mood; don't copy an image.
- No people's faces; figures only as distant silhouettes. Landmarks may be implied, never framed like a postcard.
- Keep the **centre** of the frame strong: the map crops it to a circle. 16:9 plus optional 9:16.

### Western route
1. `detroit` (Ch 1): "A gritty brick garage district at night, a single red work light over a roller door, white steam rising from a street grate, a faint glow of a distant stadium on the low clouds, raw and minimal, black and red palette, [style block]"
2. `aberdeen` (Ch 2): "A small logging town on a grey Pacific inlet at night, steady rain, wet asphalt reflecting murky aqua and teal light, timber warehouses and a misty shoreline, a watery, underwater feeling, [style block]"
3. `montreux` (Ch 3): "A dark lake at night under steep mountains, an orange fire glow on the far shore with thick smoke drifting low across the water, reflections rippling, [style block]"
4. `north-london` (Ch 4): "A narrow 1960s north London side street at night, wet cobblestones, sodium-yellow streetlights, a small club doorway glowing warm at the end of brick terraces, an old guitar amp with a torn speaker cloth just inside the door, [style block]"
5. `birmingham` (Ch 5): "An industrial English city at night in the late 1960s, a foundry's open doors throwing sparks and furnace-red light, brick chimneys and heavy grey smoke, steel and soot, [style block]"
6. `joshua-tree` (Ch 6): "An empty two-lane desert highway at dusk, twisted Joshua trees in silhouette, heat haze over the asphalt, amber and violet-grey sky fading to first stars, [style block]"
7. `new-york` (Ch 7): "A 1960s New York basement garage party at night, seen from the stairwell: a warm red and hot-pink lamp glow, haze, a small amp and drum kit on a rug, sweaty windows with the city lights blurred behind, [style block]"
8. `santa-fe` (Ch 8): "An adobe frontier town at dusk, a dusty empty street, warm lantern light in a few doorways, low hills behind, a quiet farewell mood, deep orange sky turning blue, [style block]"
9. `bay-area` (Ch 9): "A storm rolling in over a California river delta at night, dark heavy clouds lit yellow-green by distant lightning, reeds and a wooden jetty, wind on the water, [style block]"
10. `liverpool` (Ch 10): "Old river docks at sunrise, still water, warm low golden light through mist, brick warehouses and cranes in silhouette, calm and hopeful, [style block]"
11. `london-soho` (Ch 11): "A 1967 Soho side street at night, warm saffron and magenta light spilling from a basement club, liquid-light colours blurred in the haze, wet pavement, [style block]"
12. `cambridge` (Ch 12): "A quiet English river at dusk, an empty punt moored under willow trees, old stone college buildings softly lit across the water, mist, a feeling of missing someone, [style block]"
13. `seattle` (Ch 13): "Inside a packed small rock club at night, seen from the back over a crowd of silhouettes, a low stage lit teal and white, haze, the moment before the chorus hits, [style block]"

### Hindi route
14. `goa` (Ch 1): "A coastal highway in Goa at night, palm trees and the dark sea beside the road, a superbike's headlight beam cutting through humid air, warm yellow streetlights, motion blur, [style block]"
15. `mussoorie` (Ch 2): "A misty Himalayan hill station at dusk, winding mall road with old lamp posts, pine-covered slopes fading into fog, soft blue and warm lamp light, a first-crush mood, [style block]"
16. `delhi-north-campus` (Ch 3): "A Delhi university campus at night, old red-brick colonial buildings, a lone streetlight, posters too blurred to read on a wall, orange light, rebellion starting to simmer, [style block]"
17. `mumbai-bandra` (Ch 4): "A Bandra rooftop in Mumbai at night, a small band setup with amps and a drum kit under string lights, the city's towers and sea link lights in the distance, warm amber glow, [style block]"
18. `sydney` (Ch 5): "A harbour city at night seen from the water, the bridge and city lights reflected in dark rippling water, cool blue light, friends-abroad mood, no landmark framed like a postcard, [style block]"
19. `udaipur` (Ch 8): "A white marble palace on a still lake at dusk, wedding lights and marigold garlands reflected in the water, hills behind, warm gold and soft blue, [style block]"
20. `mumbai-marine-drive` (Ch 9): "Mumbai's sea-front promenade at night in the monsoon, a curve of streetlights along the bay, waves breaking on the sea wall, marigold and cyan reflections on the wet road, wind and rain, [style block]"
21. `shimla` (Ch 10): "A narrow-gauge toy train winding through pine hills at dusk, warm lit carriage windows, mist in the valley, a romantic, gentle mood, [style block]"
22. `delhi-old-delhi` (Ch 11): "A narrow Old Delhi lane at night, tangled overhead wires, a scooter's headlight in motion blur, warm orange shopfront light, steam from a food stall, chaotic chase energy, [style block]"
23. `seoul` (Ch 12): "A rain-soaked city alley at night, glowing neon in pink and cyan reflected in puddles, a lone umbrella silhouette, noir mood, any signage blurred beyond reading, [style block]"
24. `delhi-big-stage` (Ch 13): "A huge open-air stage at night in Delhi, fiery red-orange stage light and haze, a sea of raised hands in silhouette, kites and old-city rooftops beyond, homecoming energy, [style block]"
