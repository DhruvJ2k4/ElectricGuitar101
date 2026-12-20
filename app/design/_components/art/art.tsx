"use client";

import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from "react";
import { getImageProps } from "next/image";
import { ART, artPath, type ArtId } from "../../_theme/art";
import { cn } from "@/lib/utils";

const ArtContext = createContext<ReadonlySet<string>>(new Set());

/** Holds the list of art files present in public/art (scanned on the server). */
export function ArtProvider({ files, children }: { files: string[]; children: ReactNode }) {
  const set = useMemo(() => new Set(files), [files]);
  return (
    <ArtContext.Provider value={set}>
      <ArtFilters />
      {children}
    </ArtContext.Provider>
  );
}

/**
 * Shared SVG filters for photo art. `eg-knockout` turns a black studio
 * background transparent: alpha follows luminance, ramping from 0 at L 0.045 to 1
 * at L 0.14, so the near-black backdrop disappears and the subject stays solid.
 * Unlike mix-blend-mode it works inside transformed or faded (isolated) parents.
 */
function ArtFilters() {
  return (
    <svg aria-hidden width="0" height="0" focusable="false" className="pointer-events-none absolute" style={{ width: 0, height: 0 }}>
      <filter id="eg-knockout" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  2.24 7.53 0.76 0 -0.47" />
      </filter>
    </svg>
  );
}

/** Soft edge masks for photos that sit on the dark UI. */
export const FEATHER = {
  /** Square photos with a real backdrop (amps): an oval vignette. */
  oval: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 48%, transparent 98%)",
  /** Wide photos: fade every edge a little. */
  edges: "linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent), linear-gradient(180deg, transparent, #000 8%, #000 92%, transparent)",
  /** A wide band cut from a photo: deeper fades top and bottom. */
  band: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent), linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)",
} as const;

/** Which versions of a slot exist. Both false means: render the fallback. */
export function useArt(id: ArtId): { wide: string | null; tall: string | null } {
  const files = useContext(ArtContext);
  const a = ART[id];
  const wide = files.has(`${a.section}/${a.file}.webp`) ? artPath(id) : null;
  const tall = a.tall && files.has(`${a.section}/${a.file}-tall.webp`) ? artPath(id, true) : null;
  return { wide, tall };
}

/**
 * A slot for the founder's generated art. Renders the image when its file is in
 * public/art, otherwise the CSS/canvas fallback. Fills its positioned parent.
 */
export function Art({
  id,
  fallback,
  alt,
  className,
  sizes = "100vw",
  priority = false,
  position = "center",
  fit = "cover",
  prefer,
  knockout = false,
  feather,
  imgStyle,
}: {
  id: ArtId;
  /** A better version of the same image (e.g. a cutout with alpha); used when present. */
  prefer?: ArtId;
  /** Drop a black studio background (CSS filter). Skipped when `prefer` is used. */
  knockout?: boolean;
  /** CSS mask-image for soft edges (see FEATHER). */
  feather?: string;
  /** Extra styles on the <img> (e.g. zoom into a subject). */
  imgStyle?: CSSProperties;
  fallback: ReactNode;
  /** Defaults to the registry alt (empty = decorative). */
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  position?: string;
  fit?: "cover" | "contain";
}) {
  const preferred = useArt(prefer ?? id);
  const usePreferred = Boolean(prefer && (preferred.wide || preferred.tall));
  const own = useArt(id);
  const { wide, tall } = usePreferred ? preferred : own;
  const a = ART[usePreferred ? prefer! : id];
  if (!wide && !tall) return <>{fallback}</>;
  const common = { alt: alt ?? a.alt, sizes, priority } as const;
  const main = wide ?? tall!;
  const {
    props: { srcSet: mainSet, ...rest },
  } = getImageProps({ ...common, src: main, width: a.width, height: a.height });
  const tallSet =
    wide && tall ? getImageProps({ ...common, src: tall, width: a.height, height: a.width }).props.srcSet : undefined;
  return (
    <picture
      className={cn("absolute inset-0 block", className)}
      style={feather ? { maskImage: feather, WebkitMaskImage: feather, maskComposite: "intersect", WebkitMaskComposite: "source-in" } : undefined}
    >
      {tallSet && <source media="(max-aspect-ratio: 4/5)" srcSet={tallSet} />}
      <img
        {...rest}
        srcSet={mainSet}
        alt={common.alt}
        className={cn("h-full w-full", fit === "cover" ? "object-cover" : "object-contain")}
        style={{ objectPosition: position, filter: knockout && !usePreferred ? "url(#eg-knockout)" : undefined, ...imgStyle }}
      />
    </picture>
  );
}
