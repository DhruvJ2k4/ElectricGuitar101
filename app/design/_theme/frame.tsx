import type { ReactNode } from "react";
import {
  Big_Shoulders,
  Bricolage_Grotesque,
  DM_Serif_Display,
  JetBrains_Mono,
  Pirata_One,
  Syne,
  Yatra_One,
  Tilt_Neon,
} from "next/font/google";
import { ArtProvider } from "../_components/art/art";
import { DesignShell } from "../_components/shell";
import { scanArt } from "./art-scan";
import { guitarVars, SAMPLE_GUITAR } from ".";
import "../design.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["wdth", "opsz"],
  display: "swap",
});
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
// World display faces load lazily: only the world you open needs its face.
const tiltNeon = Tilt_Neon({ subsets: ["latin"], variable: "--font-tiltneon", display: "swap", preload: false });
const yatra = Yatra_One({
  weight: "400",
  subsets: ["latin", "devanagari"],
  variable: "--font-yatra",
  display: "swap",
  preload: false,
});
const shoulders = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-shoulders",
  axes: ["opsz"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const pirata = Pirata_One({ weight: "400", subsets: ["latin"], variable: "--font-pirata", display: "swap", preload: false });
const dmserif = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-dmserif",
  display: "swap",
  preload: false,
});
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap", preload: false });

const fontVars = [bricolage, jetbrains, tiltNeon, yatra, shoulders, pirata, dmserif, syne].map((f) => f.variable).join(" ");

/** Fonts, backdrop layers, art and the shell: shared by /design and the real app. */
export function DesignFrame({ children }: { children: ReactNode }) {
  return (
    <div className={`dz ${fontVars} flex flex-1 flex-col`} style={guitarVars(SAMPLE_GUITAR)}>
      <div className="dz-living" aria-hidden />
      <div className="dz-vignette" aria-hidden />
      <div className="dz-grain" aria-hidden />
      <ArtProvider files={scanArt()}>
        <DesignShell>{children}</DesignShell>
      </ArtProvider>
    </div>
  );
}
