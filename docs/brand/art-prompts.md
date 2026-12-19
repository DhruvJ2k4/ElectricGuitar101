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
6. `rhythm`: "A metronome pendulum in motion, light trails, dark background, [style block]"
7. `ready`: "A stage door opening onto bright light, haze, [style block]"

## 8. Journey cities (tour route stops) · `art/cities/`
One scene per chapter city, shown in the stop's circle and at the top of its sheet. Draft list: the cities follow
the chapter songs and will change with the song-picks thread. Night, no people's faces, no landmarks shown so
exactly that they read as a postcard, no album-cover or poster copies. Keep the **centre** of the frame strong:
the map crops it to a circle. 16:9 plus optional 9:16.
1. `detroit`: "A bare brick garage district at night, a single red work light over a roller door, white steam rising from a street grate, black and red only, raw and minimal, [style block]"
2. `seattle`: "A rain-soaked city street at night, wet asphalt reflecting murky aqua and teal light, a tall thin tower blurred in mist far away, rain streaks, underwater feeling, [style block]"
3. `montreux`: "A dark lake at night under steep mountains, an orange fire glow on the far shore with thick smoke drifting low across the water, reflections rippling, [style block]"
4. `london-mod`: "A narrow 1960s city side street at night, wet cobblestones, sodium-yellow streetlights, a small club doorway glowing warm at the end, brick terraces, [style block]"
5. `birmingham`: "An industrial skyline at night, tall brick chimneys and factory roofs, furnace-red glow from below, heavy grey smoke, steel and soot, [style block]"
6. `phoenix`: "A desert highway at dusk, flat-topped mesas, a lone saguaro cactus in silhouette, amber haze over the horizon, first stars above, [style block]"
7. `andover`: "A small English market-town high street at night in the 1960s, a dance hall's hot pink and red lamps spilling onto wet pavement, [style block]"
8. `los-angeles`: "Low hills at dusk above a sprawling city, palm tree silhouettes, dusty gold sunset fading into deep blue, city lights starting to glow, [style block]"
9. `mumbai`: "A sea-front promenade at night in the monsoon, a curve of streetlights along the bay, marigold neon and cyan reflections on the wet road, rain, [style block]"
10. `delhi-nizamuddin`: "An old city lane at night leading to a white marble shrine courtyard, rows of candle and oil-lamp light, deep green shadows, quiet and devotional, no people's faces, [style block]"
11. `london-psych`: "A late-1960s basement club at night, warm saffron and magenta liquid-light projections blurring across brick walls and haze, an empty small stage, [style block]"
12. `new-york`: "A late-night avenue between tall steel-blue towers, sodium orange street light, steam rising from the street, empty crosswalk, [style block]"
13. `delhi-homecoming`: "Rooftops of an old city at night, a small rooftop stage lit fiery red-orange, kites in the dark sky, strings of lights, the dense city below, [style block]"
