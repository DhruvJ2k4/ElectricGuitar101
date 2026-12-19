"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CircleIcon, PlayIcon } from "lucide-react";
import { Art } from "../../_components/art/art";
import { DifficultyMeter } from "../../_components/difficulty";
import { Sheet } from "../../_components/sheet";
import { WorldCanvas } from "../../_components/world-canvas/world-canvas";
import { WorldTitle } from "../../_components/world-title";
import { LIBRARY, byLine, songCourse, type Song } from "../../_data/library";
import { pluck, stringFreq } from "../../_lib/audio";
import { SONG_COVER, WORLD_COVER } from "../../_theme/art";
import { WORLDS, WORLD_ORDER, worldVars, type WorldId } from "../../_theme/worlds";
import { cn } from "@/lib/utils";

/** Drawn playlist cover: the world's living background with its name set big. */
function DrawnCover({ world, small = false }: { world: WorldId; small?: boolean }) {
  const w = WORLDS[world];
  return (
    <span className="absolute inset-0 flex flex-col justify-end overflow-hidden bg-(--w-bg)">
      <span className="absolute inset-0">
        <WorldCanvas world={world} mode="mini" />
      </span>
      <span className="absolute inset-0 bg-[linear-gradient(0deg,color-mix(in_oklab,var(--w-bg)_85%,transparent),transparent_60%)]" />
      {!small && (
        <span aria-hidden className="t-world relative p-4 text-[15px] text-(--w-ink)/80" style={{ ...w.displayStyle, fontSize: undefined, lineHeight: 1 }}>
          {w.genre}
        </span>
      )}
    </span>
  );
}

function coverFor(world: WorldId, song?: Song) {
  const id = (song && SONG_COVER[song.title]) ?? WORLD_COVER[world];
  return id;
}

export function PlaylistView({ world }: { world: WorldId }) {
  const w = WORLDS[world];
  const songs = LIBRARY[world];
  const ready = songs.filter((s) => s.licence !== "candidate");
  const first = ready[0];
  const next = WORLD_ORDER[(WORLD_ORDER.indexOf(world) + 1) % WORLD_ORDER.length];
  const [open, setOpen] = useState<Song | null>(null);
  const cover = coverFor(world);

  return (
    <div data-world={world} style={worldVars(world)} className="relative isolate flex flex-1 flex-col bg-(--w-bg) text-(--w-ink)">
      {/* The world, fixed behind the page. Photo art replaces the canvas when it lands. */}
      <div aria-hidden className="fixed inset-0 -z-10 lg:left-[232px]">
        <Art id={`worlds/${world}`} position="70% center" fallback={<WorldCanvas world={world} />} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,color-mix(in_oklab,var(--w-bg)_40%,transparent)_35%,var(--w-bg)_75%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--w-bg)_75%,transparent)_0%,transparent_65%)]" />
      </div>
      <p className="sr-only">Background: {w.backgroundLabel}.</p>

      <div className="mx-auto w-full max-w-[1240px] px-4 pt-3 pb-12 sm:px-6 lg:px-10 lg:pt-6">
        <Link href="/design/library" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[15px] text-(--w-muted) hover:text-(--w-ink)">
          <ChevronLeftIcon aria-hidden className="size-4" />
          Library
        </Link>

        {/* Streaming-style header: cover, title, play */}
        <header className="flex flex-col gap-5 pt-4 pb-7 sm:flex-row sm:items-end sm:gap-8 lg:pt-10 lg:pb-10">
          <div className="relative size-[168px] shrink-0 overflow-hidden rounded-[18px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 sm:size-[220px] lg:size-[260px]">
            {cover ? <Art id={cover} sizes="260px" fallback={<DrawnCover world={world} />} /> : <DrawnCover world={world} />}
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <p className="text-[14px] font-medium">Playlist · {w.genre}</p>
            <WorldTitle world={world} as="h1" className="text-[60px] sm:text-[92px] lg:text-[128px]" />
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-3">
              {first && (
                <Link
                  href="/design/lesson"
                  onClick={() => pluck(stringFreq(6), { gain: 0.6, tone: 0.75 })}
                  className="btn btn-primary min-h-14 gap-2.5 px-6 text-[17px]"
                  style={{ ["--btn-bg" as string]: "var(--w-accent)", ["--btn-fg" as string]: "var(--w-on-accent)" }}
                >
                  <PlayIcon aria-hidden className="size-5 fill-current" />
                  Start {first.title}
                </Link>
              )}
              <p className="text-[15px] text-(--w-muted)">
                {songs.length} songs · {ready.length} ready
              </p>
            </div>
          </div>
        </header>

        {/* Track list */}
        <section aria-labelledby="tracks-title" className="rounded-[24px] bg-(--w-bg)/80 p-1.5 backdrop-blur-md sm:p-3">
          <h2 id="tracks-title" className="sr-only">
            Songs
          </h2>
          <div aria-hidden className="hidden grid-cols-[48px_minmax(0,1fr)_150px_110px_28px] gap-4 border-b border-(--w-ink)/10 px-3 pt-1 pb-2.5 text-[13px] text-(--w-muted) lg:grid">
            <span className="text-center">#</span>
            <span>Title</span>
            <span>Difficulty</span>
            <span>Tempo</span>
            <span />
          </div>
          <ol>
            {songs.map((s, i) => (
              <li key={s.title} className="setlist-row rounded-xl first:border-t-0">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(s);
                    pluck(stringFreq(5, (i * 2) % 7), { gain: 0.35, tone: 0.7 });
                  }}
                  aria-haspopup="dialog"
                  className="group grid min-h-16 w-full grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-2.5 text-left sm:px-3 lg:grid-cols-[48px_minmax(0,1fr)_150px_110px_28px] lg:gap-4"
                >
                  <span className="setlist-num t-world relative flex size-8 items-center justify-center justify-self-center rounded-md text-[22px] text-(--w-accent-text) lg:size-10 lg:text-[26px]" style={{ ...w.displayStyle, lineHeight: 1 }}>
                    <span className="transition-opacity group-hover:opacity-0" aria-hidden>
                      {i + 1}
                    </span>
                    <PlayIcon aria-hidden className="absolute size-4 fill-current opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[16px] leading-tight font-semibold sm:text-[17px]">
                      <span className="sr-only">{i + 1}. </span>
                      {s.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[14px] text-(--w-muted)">
                      {byLine(s)}
                      {s.licence === "candidate" ? " · not cleared yet" : ""}
                    </span>
                  </span>
                  <span className="hidden lg:block">
                    <DifficultyMeter world={world} value={s.difficulty} />
                  </span>
                  <span className="t-mono text-right text-[14px] lg:text-left">
                    {s.bpm ? (
                      <>
                        {s.bpm}
                        <span className="text-(--w-muted)"> BPM</span>
                      </>
                    ) : (
                      <span className="text-(--w-muted)">
                        <span aria-hidden>–</span>
                        <span className="sr-only">Tempo set after the part is checked</span>
                      </span>
                    )}
                  </span>
                  <ChevronRightIcon aria-hidden className="hidden size-4 text-(--w-muted) transition-transform group-hover:translate-x-0.5 lg:block" />
                </button>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[60ch] text-[13px] text-(--w-muted)">Songs marked not cleared yet are listed by title only until their parts are checked and licensed.</p>
          <Link href={`/design/library/${next}`} className="btn btn-quiet shrink-0 border-(--w-ink)/25 bg-transparent text-(--w-ink)">
            Next world: {WORLDS[next].name}
          </Link>
        </div>
      </div>

      <SongSheet world={world} song={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function SongSheet({ world, song, onClose }: { world: WorldId; song: Song | null; onClose: () => void }) {
  const w = WORLDS[world];
  const [shown, setShown] = useState<Song | null>(song);
  // Keep the last song on screen while the sheet animates closed.
  if (song && song !== shown) setShown(song);
  const s = song ?? shown;
  const course = s ? songCourse(s) : null;
  const missing = course?.prereqs.filter((p) => !p.learned).length ?? 0;
  const cover = s ? coverFor(world, s) : undefined;

  return (
    <Sheet
      open={!!song}
      onClose={onClose}
      labelledBy="song-title"
      style={{ ...worldVars(world), ["--sheet-bg" as string]: `linear-gradient(180deg, ${w.palette.surface}, ${w.palette.bg})`, ["--sheet-ink" as string]: w.palette.ink, ["--c-muted" as string]: w.palette.muted }}
      title={
        s && (
          <div className="flex items-center gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10">
              {cover ? <Art id={cover} sizes="64px" fallback={<DrawnCover world={world} small />} /> : <DrawnCover world={world} small />}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] text-(--w-muted)">Song course</p>
              <h2 id="song-title" className="t-world truncate text-[28px] leading-tight text-(--w-accent-text)" style={{ ...w.displayStyle, lineHeight: 1.05 }}>
                {s.title}
              </h2>
              <p className="truncate text-[14px] text-(--w-muted)">{byLine(s)}</p>
            </div>
          </div>
        )
      }
    >
      {s && course && (
        <div data-world={world} className="flex flex-col gap-6 pt-3">
          {s.licence === "candidate" ? (
            <p className="text-[16px] leading-relaxed">
              This part hasn&apos;t been checked against the recording or licensed yet, so there&apos;s no tab. It joins the course once it&apos;s cleared.
            </p>
          ) : (
            <>
              <section aria-labelledby="needs-title">
                <h3 id="needs-title" className="text-[15px] font-semibold">
                  You&apos;ll need
                </h3>
                <ul className="mt-2 flex flex-col">
                  {course.prereqs.map((p) => (
                    <li key={p.skill} className="flex min-h-11 items-center gap-3 border-t border-(--w-ink)/10 text-[15px]">
                      {p.learned ? (
                        <CheckIcon aria-hidden className="size-4 shrink-0 text-(--w-accent-text)" strokeWidth={3} />
                      ) : (
                        <CircleIcon aria-hidden className="size-4 shrink-0 text-(--w-muted)" />
                      )}
                      <span className="flex-1">{p.skill}</span>
                      <span className="text-[13px] text-(--w-muted)">{p.learned ? "Learned" : p.where}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="parts-title">
                <h3 id="parts-title" className="text-[15px] font-semibold">
                  {course.parts.length} parts
                </h3>
                <ol className="mt-2 flex flex-col">
                  {course.parts.map((p, i) => (
                    <li key={p.title} className="flex min-h-12 items-center gap-3 border-t border-(--w-ink)/10">
                      <span className="t-world w-6 text-center text-[20px] text-(--w-accent-text)" style={{ ...w.displayStyle, lineHeight: 1 }} aria-hidden>
                        {i + 1}
                      </span>
                      <span className="flex-1 text-[15px]">
                        <span className="sr-only">Part {i + 1}: </span>
                        {p.title}
                      </span>
                      <span className={cn("text-[13px] text-(--w-muted)", p.detail.includes("BPM") && "t-mono")}>{p.detail}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <div className="flex flex-col gap-2">
                <Link
                  href="/design/lesson"
                  className="btn btn-primary min-h-13 text-[16px]"
                  style={{ ["--btn-bg" as string]: "var(--w-accent)", ["--btn-fg" as string]: "var(--w-on-accent)" }}
                >
                  <PlayIcon aria-hidden className="size-4 fill-current" />
                  {missing ? "Start with the missing skills" : "Start part 1"}
                </Link>
                {missing > 0 && <p className="text-center text-[13px] text-(--w-muted)">They come first, as short lessons, then part 1.</p>}
              </div>
            </>
          )}
        </div>
      )}
    </Sheet>
  );
}


