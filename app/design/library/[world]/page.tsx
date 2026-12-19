import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon } from "lucide-react";
import { WorldCanvas } from "../../_components/world-canvas/world-canvas";
import { WorldTitle } from "../../_components/world-title";
import { DifficultyMeter } from "../../_components/difficulty";
import { LIBRARY, LICENCE_LABEL, RUNGS, tierTempos } from "../../_data/library";
import { WORLDS, WORLD_ORDER, isWorldId, worldVars } from "../../_theme/worlds";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return WORLD_ORDER.map((world) => ({ world }));
}

export async function generateMetadata({ params }: PageProps<"/design/library/[world]">): Promise<Metadata> {
  const { world } = await params;
  return { title: isWorldId(world) ? WORLDS[world].name : "Playlist" };
}

export default function WorldPage({ params }: PageProps<"/design/library/[world]">) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <WorldContent params={params} />
    </Suspense>
  );
}

async function WorldContent({ params }: { params: Promise<{ world: string }> }) {
  const { world } = await params;
  if (!isWorldId(world)) notFound();
  const w = WORLDS[world];
  const songs = LIBRARY[world];
  const ready = songs.filter((s) => s.licence !== "candidate");
  const idx = WORLD_ORDER.indexOf(world);
  const next = WORLD_ORDER[(idx + 1) % WORLD_ORDER.length];

  return (
    <div data-world={world} style={worldVars(world)} className="relative isolate flex flex-1 flex-col bg-(--w-bg) text-(--w-ink)">
      {/* Living world background, fixed behind the page, with a scrim for reading. */}
      <div aria-hidden className="fixed inset-0 -z-10 lg:left-[232px]">
        <WorldCanvas world={world} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,color-mix(in_oklab,var(--w-bg)_30%,transparent)_45%,var(--w-bg)_92%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--w-bg)_80%,transparent)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-(--w-bg)/45 sm:hidden" />
      </div>
      <p className="sr-only">Background: {w.backgroundLabel}.</p>

      <div className="mx-auto w-full max-w-[1240px] px-4 pt-4 pb-14 sm:px-6 lg:px-10 lg:pt-8">
        <Link href="/design/library" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[15px] text-(--w-muted) hover:text-(--w-ink)">
          <ChevronLeftIcon aria-hidden className="size-4" />
          Library
        </Link>

        <header className="flex min-h-[46vh] flex-col justify-end gap-5 pt-10 pb-10 lg:min-h-[52vh]">
          <p className="text-[16px] font-medium text-(--w-ink)">{w.genre} playlist</p>
          <WorldTitle world={world} as="h1" className="text-[76px] sm:text-[128px] lg:text-[168px]" />
          <p className="max-w-[52ch] text-[18px] leading-relaxed">{w.blurb}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/design/lesson"
              className="btn btn-primary min-h-12 px-6"
              style={{ ["--btn-bg" as string]: "var(--w-accent)", ["--btn-fg" as string]: "var(--w-on-accent)" }}
            >
              Practise {ready[0]?.title ?? "the first song"}
            </Link>
            <span className="text-[15px] text-(--w-muted)">
              {songs.length} songs, {ready.length} ready to play now
            </span>
          </div>
        </header>

        <section aria-labelledby="setlist-title" className="rounded-[26px] bg-(--w-bg)/80 p-2 backdrop-blur-md sm:p-4">
          <h2 id="setlist-title" className="t-world px-3 pt-3 pb-4 text-[34px] text-(--w-accent-text) sm:text-[42px]" style={w.displayStyle}>
            Setlist
          </h2>
          <div
            aria-hidden
            className="hidden grid-cols-[56px_minmax(0,1.5fr)_minmax(0,1.2fr)_120px_150px_150px] gap-4 px-3 pb-2 text-[13px] text-(--w-muted) lg:grid"
          >
            <span />
            <span>Song</span>
            <span>Skills</span>
            <span>Difficulty</span>
            <span>Tempo</span>
            <span>Stage</span>
          </div>
          <ol>
            {songs.map((s, i) => {
              const tiers = s.bpm ? tierTempos(s.bpm) : null;
              return (
                <li
                  key={s.title}
                  className="setlist-row grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 gap-y-3 rounded-xl px-3 py-4 transition-[background,transform] duration-200 lg:grid-cols-[56px_minmax(0,1.5fr)_minmax(0,1.2fr)_120px_150px_150px] lg:items-center"
                >
                  <span
                    className="setlist-num t-world row-span-2 flex size-11 items-center justify-center self-start rounded-lg text-[26px] text-(--w-accent-text) lg:row-span-1 lg:size-12 lg:self-center lg:text-[30px]"
                    style={{ ...w.displayStyle, lineHeight: 1 }}
                    aria-hidden
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[18px] leading-tight font-semibold">
                      <span className="sr-only">{i + 1}. </span>
                      {s.title}
                    </p>
                    <p className="mt-1 text-[14px] text-(--w-muted)">
                      {s.by}
                      {s.part ? `, ${s.part}` : ""}
                    </p>
                    <p
                      className={cn(
                        "mt-1.5 inline-flex items-center gap-1.5 text-[13px]",
                        s.licence === "candidate" ? "text-(--w-muted)" : "text-(--w-ink)",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "size-2 rounded-full",
                          s.licence === "candidate" ? "border border-(--w-muted)" : "bg-(--w-accent)",
                        )}
                      />
                      {LICENCE_LABEL[s.licence]}
                    </p>
                  </div>
                  <ul className="col-start-2 flex flex-wrap gap-1.5 lg:col-start-auto" aria-label="Skills">
                    {s.skills.map((k) => (
                      <li key={k} className="rounded-full border border-(--w-ink)/20 px-2 py-0.5 text-[12.5px] text-(--w-ink)/90">
                        {k}
                      </li>
                    ))}
                  </ul>
                  <div className="col-start-2 flex flex-wrap items-center gap-x-6 gap-y-2 lg:contents">
                    <DifficultyMeter world={world} value={s.difficulty} />
                    <div className="text-[14px]">
                      <span className="sr-only">Tempo: </span>
                      {tiers ? (
                        <>
                          <span className="t-mono text-[17px] font-semibold">{s.bpm} BPM</span>
                          <span className="t-mono block text-[12px] text-(--w-muted)">
                            Slow {tiers.slow}, Steady {tiers.steady}
                          </span>
                        </>
                      ) : (
                        <span className="text-(--w-muted)">Set after check</span>
                      )}
                    </div>
                    <div className="text-[14px]">
                      <span className="sr-only">Stage: </span>
                      <span className="block font-semibold">{RUNGS[s.rung].name}</span>
                      <span className="t-mono text-[12px] text-(--w-muted)">{RUNGS[s.rung].days}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[62ch] text-[13px] leading-relaxed text-(--w-muted)">
            Originals and public-domain tunes have draft tempos. Candidates are listed by title only until their parts are checked and licensed.
          </p>
          <Link href={`/design/library/${next}`} className="btn btn-quiet shrink-0 border-(--w-ink)/25 bg-transparent text-(--w-ink)">
            Next world: {WORLDS[next].name}
          </Link>
        </div>
      </div>
    </div>
  );
}
