import type { ReactNode } from "react";
import Link from "next/link";
import { Art } from "../_components/art/art";
import { WorldCanvas } from "../_components/world-canvas/world-canvas";
import { WorldTitle } from "../_components/world-title";
import { LIBRARY, RUNGS, type Song } from "../_data/library";
import { WORLDS, WORLD_ORDER, worldVars, type WorldId } from "../_theme/worlds";
import { cn } from "@/lib/utils";


const TILE: Record<WorldId, string> = {
  "bombay-fuzz": "lg:col-span-2 lg:row-span-2 min-h-[340px] lg:min-h-[520px]",
  arena: "lg:col-span-2 min-h-[240px]",
  iron: "min-h-[240px]",
  "juke-joint": "min-h-[240px]",
  "fuzz-zine": "lg:col-span-4 min-h-[220px]",
};

function countLine(songs: Song[]) {
  const own = songs.filter((s) => s.licence !== "candidate").length;
  return `${songs.length} songs, ${own} ready to play`;
}

/** Library index, shared by /design/library and the real app (base ""). */
export function LibraryIndex({ base, top }: { base: string; top?: ReactNode }) {
  const firstStage = WORLD_ORDER.flatMap((id) =>
    LIBRARY[id].filter((s) => s.rung === "riff").map((s) => ({ ...s, world: id })),
  );

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-12 sm:px-6 lg:px-10 lg:pt-10">
      <div className="mb-6 flex flex-col gap-2 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="t-display text-[48px] sm:text-[72px]">Library</h1>
        <p className="max-w-[48ch] text-[16px] text-(--c-muted)">
          Songs grouped by sound. Every playlist uses the same lessons and stages underneath, so pick the one you&apos;d play for fun.
        </p>
      </div>

      {top}
      <ul className="grid gap-3 lg:grid-cols-4 lg:gap-4">
        {WORLD_ORDER.map((id) => {
          const w = WORLDS[id];
          const songs = LIBRARY[id];
          const big = id === "bombay-fuzz";
          return (
            <li key={id} className={cn("relative", TILE[id])} data-world={id} style={worldVars(id)}>
              <Link
                href={`${base}/library/${id}`}
                className="group absolute inset-0 isolate flex flex-col justify-end overflow-hidden rounded-[24px] border border-white/10 bg-(--w-bg) p-5 text-(--w-ink) transition-colors hover:border-white/30 sm:p-7"
              >
                <span aria-hidden className="absolute inset-0 -z-10">
                  <Art id={`worlds/${id}`} sizes="(min-width: 1024px) 50vw, 100vw" position="70% center" fallback={<WorldCanvas world={id} mode="mini" />} />
                  <span className="absolute inset-0 bg-[linear-gradient(0deg,var(--w-bg)_22%,color-mix(in_oklab,var(--w-bg)_78%,transparent)_55%,transparent_92%)]" />
                </span>
                <span className="text-[14px] font-medium text-(--w-ink)">{w.genre}</span>
                <WorldTitle world={id} as="h2" className={big ? "mt-1 text-[60px] sm:text-[96px]" : "mt-1 text-[44px] sm:text-[54px]"} />
                <span className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[14px] text-(--w-ink)/85">{countLine(songs)}</span>
                  <span className="text-[14px] font-semibold text-(--w-accent-text) group-hover:underline">Open playlist</span>
                </span>
                {big && (
                  <span className="mt-4 hidden max-w-[46ch] text-[16px] leading-relaxed text-(--w-ink)/85 sm:block">{w.blurb}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="first-stage" className="mt-12">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="first-stage" className="t-head text-[26px]">
            Riff songs for your first stage
          </h2>
          <p className="text-[14px] text-(--c-muted)">{RUNGS.riff.days}. Single notes, one finger per fret.</p>
        </div>
        <ul className="grid border-t border-(--c-rule) sm:grid-cols-2 sm:gap-x-10">
          {firstStage.map((s) => (
            <li key={s.title} className="flex min-h-16 items-center justify-between gap-4 border-b border-(--c-rule) py-3" style={worldVars(s.world)}>
              <span className="flex flex-col">
                <span className="text-[16px] font-semibold">{s.title}</span>
                <span className="text-[14px] text-(--c-muted)">
                  {s.by}
                  {s.licence === "candidate" ? ", candidate, part not checked" : ""}
                </span>
              </span>
              <span className="t-world shrink-0 text-[15px] text-(--w-accent-text)" style={{ ...WORLDS[s.world].displayStyle, lineHeight: 1 }}>
                {WORLDS[s.world].name}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[70ch] text-[13px] leading-relaxed text-(--c-muted)">
          Real-song titles are candidates from the curriculum map. Nobody has checked their parts yet and they are not licensed, so this preview
          shows no tabs, lyrics or tempos for them.
        </p>
      </section>
    </div>
  );
}
