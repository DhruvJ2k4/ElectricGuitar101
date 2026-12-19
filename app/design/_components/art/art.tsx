"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { getImageProps } from "next/image";
import { ART, artPath, type ArtId } from "../../_theme/art";
import { cn } from "@/lib/utils";

const ArtContext = createContext<ReadonlySet<string>>(new Set());

/** Holds the list of art files present in public/art (scanned on the server). */
export function ArtProvider({ files, children }: { files: string[]; children: ReactNode }) {
  const set = useMemo(() => new Set(files), [files]);
  return <ArtContext.Provider value={set}>{children}</ArtContext.Provider>;
}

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
}: {
  id: ArtId;
  fallback: ReactNode;
  /** Defaults to the registry alt (empty = decorative). */
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  position?: string;
  fit?: "cover" | "contain";
}) {
  const { wide, tall } = useArt(id);
  const a = ART[id];
  if (!wide && !tall) return <>{fallback}</>;
  const common = { alt: alt ?? a.alt, sizes, priority } as const;
  const main = wide ?? tall!;
  const {
    props: { srcSet: mainSet, ...rest },
  } = getImageProps({ ...common, src: main, width: a.width, height: a.height });
  const tallSet =
    wide && tall ? getImageProps({ ...common, src: tall, width: a.height, height: a.width }).props.srcSet : undefined;
  return (
    <picture className={cn("absolute inset-0 block", className)}>
      {tallSet && <source media="(max-aspect-ratio: 4/5)" srcSet={tallSet} />}
      <img {...rest} srcSet={mainSet} alt={common.alt} className={cn("h-full w-full", fit === "cover" ? "object-cover" : "object-contain")} style={{ objectPosition: position }} />
    </picture>
  );
}
