import type { GuitarType } from "./guitars";
import type { WorldId } from "./worlds";

/**
 * Art registry. Every image named in docs/brand/art-prompts.md has a slot here,
 * mapped to `public/art/<section>/<file>.webp`. Screens ask for an ArtId; if the
 * file is not in `public/art` yet, they render their CSS/canvas fallback instead.
 *
 * Drop-in rules (no code changes needed):
 * - Wide (16:9) or square art: `public/art/<section>/<file>.webp`
 * - Optional phone version (9:16) for wide scenes: `public/art/<section>/<file>-tall.webp`
 *   If only one of the two exists, it is used at every size.
 * - Guitars: run `python3 -I scripts/art-cutout.py` after dropping a new photo. It writes
 *   `<file>-cut.webp` with the black studio background removed; screens prefer it.
 *   Without it they fall back to the original with a CSS luminance knockout.
 * The design layout scans `public/art` on the server (at build time in production,
 * per request in dev), so a new file shows up on the next build or reload.
 */

export type ArtSection =
  | "worlds"
  | "covers"
  | "guitars"
  | "amps"
  | "avatar"
  | "badges"
  | "onboarding"
  | "cities";
export type ArtShape = "wide" | "square" | "portrait";

interface ArtSlot {
  section: ArtSection;
  file: string;
  shape: ArtShape;
  /** Intrinsic size we ask the generator for; used for layout hints only. */
  width: number;
  height: number;
  /** Has a 9:16 phone version per the prompt sheet. */
  tall?: boolean;
  /** Alt text. Empty for decorative backgrounds. */
  alt: string;
}

const wide = (section: ArtSection, file: string, alt = ""): ArtSlot => ({
  section,
  file,
  shape: "wide",
  width: 1920,
  height: 1080,
  tall: true,
  alt,
});
const square = (section: ArtSection, file: string, alt: string): ArtSlot => ({
  section,
  file,
  shape: "square",
  width: 1200,
  height: 1200,
  alt,
});

export const WORLD_FILES = {
  "bombay-fuzz": "bombay-fuzz",
  arena: "arena",
  iron: "iron",
  "juke-joint": "juke-joint",
  "fuzz-zine": "fuzz-zine",
} as const satisfies Record<WorldId, string>;

export const COVER_FILES = [
  "cover-film-rock",
  "cover-stadium-chant",
  "cover-riff-classic",
  "cover-desert-strum",
  "cover-original-monsoon-riff",
  "cover-boss-song",
] as const;

export const GUITAR_FILES = {
  "s-style": "s-style-sunburst",
  "t-style": "t-style-butterscotch",
  "lp-style": "lp-style-goldtop",
  superstrat: "superstrat-neon",
} as const satisfies Record<GuitarType, string>;

export const AMP_FILES = [
  "practice-amp",
  "modelling-amp",
  "headphone-rig",
  "tube-combo",
] as const;
export type AmpType = (typeof AMP_FILES)[number];

export const OUTFITS = [
  "street-hoodie",
  "leather-jacket",
  "kurta-and-boots",
  "stage-shirt",
] as const;
export type Outfit = (typeof OUTFITS)[number];

export const BADGE_FILES = [
  "pick-t1-celluloid",
  "pick-t2-wood",
  "pick-t3-stone",
  "pick-t4-metal",
  "pick-t5-tube",
] as const;

/**
 * One scene per journey stop (city or neighbourhood), both routes. Slugs match
 * `city.slug` in _data/journey.ts and section 8 of docs/brand/art-prompts.md.
 */
export const CITY_FILES = [
  // Western route
  "detroit",
  "aberdeen",
  "montreux",
  "north-london",
  "birmingham",
  "joshua-tree",
  "new-york",
  "santa-fe",
  "bay-area",
  "liverpool",
  "london-soho",
  "cambridge",
  "seattle",
  // Hindi route (Ch 6–7 share the Western stop)
  "goa",
  "mussoorie",
  "delhi-north-campus",
  "mumbai-bandra",
  "sydney",
  "udaipur",
  "mumbai-marine-drive",
  "shimla",
  "delhi-old-delhi",
  "seoul",
  "delhi-big-stage",
] as const;
export type CityFile = (typeof CITY_FILES)[number];

export const ONBOARDING_FILES = [
  "welcome",
  "guitar-pick",
  "amp-pick",
  "listen",
  "tune",
  "rhythm",
  "ready",
] as const;
export type OnboardingArt = (typeof ONBOARDING_FILES)[number];

type GuitarFile = (typeof GUITAR_FILES)[GuitarType];

export type ArtId =
  | `worlds/${WorldId}`
  | `covers/${(typeof COVER_FILES)[number]}`
  | `guitars/${GuitarFile}`
  | `guitars/${GuitarFile}-controls`
  | `guitars/${GuitarFile}-cut`
  | `amps/${AmpType}`
  | `avatar/${Outfit}-${GuitarType}`
  | `badges/${(typeof BADGE_FILES)[number]}`
  | `onboarding/${OnboardingArt}`
  | `cities/${CityFile}`;

function buildRegistry(): Record<ArtId, ArtSlot> {
  const r: Partial<Record<ArtId, ArtSlot>> = {};
  for (const [id, file] of Object.entries(WORLD_FILES)) {
    r[`worlds/${id as WorldId}`] = wide("worlds", file);
  }
  for (const file of COVER_FILES)
    r[`covers/${file}`] = square("covers", file, "");
  for (const file of Object.values(GUITAR_FILES)) {
    r[`guitars/${file}`] = {
      section: "guitars",
      file,
      shape: "wide",
      width: 1935,
      height: 1080,
      alt: "",
    };
    r[`guitars/${file}-cut`] = {
      section: "guitars",
      file: `${file}-cut`,
      shape: "wide",
      width: 1935,
      height: 1080,
      alt: "",
    };
    r[`guitars/${file}-controls`] = {
      section: "guitars",
      file: `${file}-controls`,
      shape: "wide",
      width: 1920,
      height: 1080,
      alt: "",
    };
  }
  for (const file of AMP_FILES)
    r[`amps/${file}`] = {
      section: "amps",
      file,
      shape: "square",
      width: 1200,
      height: 1200,
      alt: "",
    };
  for (const outfit of OUTFITS) {
    for (const g of Object.keys(GUITAR_FILES) as GuitarType[]) {
      r[`avatar/${outfit}-${g}`] = {
        section: "avatar",
        file: outfit, // one photo per outfit for now
        shape: "portrait",
        width: 1080,
        height: 1440,
        alt: "",
      };
    }
  }
  for (const file of BADGE_FILES)
    r[`badges/${file}`] = square("badges", file, "");
  for (const file of ONBOARDING_FILES)
    r[`onboarding/${file}`] = wide("onboarding", file);
  for (const file of CITY_FILES) r[`cities/${file}`] = wide("cities", file);
  return r as Record<ArtId, ArtSlot>;
}

export const ART: Record<ArtId, ArtSlot> = buildRegistry();

export const ART_IDS = Object.keys(ART) as ArtId[];

/** Public URL for a slot. `tall` asks for the 9:16 phone version. */
export function artPath(id: ArtId, tall = false): string {
  const a = ART[id];
  return `/art/${a.section}/${a.file}${tall ? "-tall" : ""}.webp`;
}

/** Playlist cover per world. Worlds without a prompt yet fall back to the drawn cover. */
export const WORLD_COVER: Partial<Record<WorldId, ArtId>> = {
  "bombay-fuzz": "covers/cover-film-rock",
  arena: "covers/cover-riff-classic",
  iron: "covers/cover-stadium-chant",
  "juke-joint": "covers/cover-desert-strum",
};

/** Song covers named in the prompt sheet. */
export const SONG_COVER: Record<string, ArtId> = {
  "Monsoon Riff": "covers/cover-original-monsoon-riff",
  Headliner: "covers/cover-boss-song",
  "Saadda Haq": "covers/cover-boss-song",
  Ember: "covers/cover-boss-song",
};
