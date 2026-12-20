import type { Metadata } from "next";
import Link from "next/link";
import { HeroGlow } from "./_components/hero-glow";
import { PluckStrings } from "./_components/pluck-strings";
import { PreviewTag, Wordmark } from "./_components/shell";
import { WorldSwitcher } from "./_components/world-switcher";

export const metadata: Metadata = { title: { absolute: "Concept preview · ElectricGuitar101 (working name)" } };

const SCREENS = [
  { href: "/design/onboarding", name: "Onboarding", note: "Level, your guitar and amp, first tuning, then lesson 1 or straight home. One tap per question." },
  { href: "/design/today", name: "Today", note: "One lesson, one number, one button. A side quest and the tools, folded small." },
  { href: "/design/journey", name: "Journey", note: "A tour, city to city, on a Western or a Hindi route. Every chapter ends on a song." },
  { href: "/design/library", name: "Library", note: "Songs as genre playlists. Each one opens into its own world." },
  { href: "/design/lesson?fast=1", name: "Lesson player", note: "Opens on a ready screen with a short watch-it-first demo; after \"I've got my guitar, start\" it runs hands-free. The new skill plays in rounds with breathers. Demo steps are short (?fast=1)." },
  { href: "/design/tuner", name: "Tuner", note: "Needle and strobe modes, string by string. A demo pitch until the mic is wired up." },
  { href: "/design/rig", name: "Rig", note: "Guitar, two pedals and an amp. Real knobs, a pickup switch you can hear, and a short tour." },
  { href: "/design/you", name: "You", note: "Your player, your guitar, badges you earned by playing, and minutes played." },
  { href: "/design/picks", name: "Pick badges", note: "Five pick materials, celluloid to glowing tube, and the lesson-end reveal." },
];

export default function DesignIndex() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8">
        <Wordmark />
        <div className="flex items-center gap-1">
          <Link href="/wireframes" className="hidden min-h-11 items-center px-3 text-[13px] text-(--c-muted) hover:text-(--c-text) sm:inline-flex">
            Low-fi wireframes
          </Link>
          <PreviewTag />
        </div>
      </header>

      <section aria-labelledby="hero-title" className="relative isolate flex flex-col pt-6 sm:pt-12 lg:min-h-[calc(100dvh-4rem)] lg:justify-between">
        <HeroGlow />
        <div className="mx-auto grid w-full max-w-[1320px] gap-6 px-4 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
          <h1 id="hero-title" className="t-display text-[54px] sm:text-[88px] lg:text-[124px]">
            Plug in.
            <br />
            Play something real today.
          </h1>
          <div className="flex max-w-[44ch] flex-col gap-5 pb-3 text-[17px] leading-relaxed text-(--c-muted)">
            <p>
              <span className="text-(--c-text)">Daily electric guitar lessons on your own guitar and amp.</span> Fifteen minutes,
              mostly playing. Sore fingertips and buzzing are normal in the first weeks, so the lessons plan for them.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/design/today" className="btn btn-primary">
                Open Today
              </Link>
              <Link href="/design/lesson" className="btn btn-quiet">
                Try the lesson player
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 lg:mt-6">
          <PluckStrings height={290} introStrum label="Signature strings" className="mx-auto max-w-[1600px]" />
          <p className="mx-auto mt-2 max-w-[1320px] px-4 text-[13px] text-(--c-muted) sm:px-8">
            Tap a string to pluck it where you touch, or drag across to strum. Frets sit at real 12-TET spacing. Keyboard: Tab to the
            strings, arrows to move, Enter to pluck.
          </p>
        </div>
      </section>

      <section aria-labelledby="worlds-title" className="mx-auto w-full max-w-[1320px] px-4 pt-20 sm:px-8 lg:pt-28">
        <div className="mb-6 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="worlds-title" className="t-display text-[40px] sm:text-[56px]">
            Every genre is a world
          </h2>
          <p className="max-w-[46ch] text-[16px] text-(--c-muted)">
            Each playlist has its own type, colour and living background. The lesson underneath stays the same, so nothing gets harder to
            find.
          </p>
        </div>
        <WorldSwitcher />
      </section>

      <section aria-labelledby="screens-title" className="mx-auto w-full max-w-[1320px] px-4 pt-20 pb-24 sm:px-8 lg:pt-28">
        <h2 id="screens-title" className="t-display mb-6 text-[40px] sm:text-[56px]">
          Screens in this preview
        </h2>
        <ul className="grid border-t border-(--c-rule) lg:grid-cols-2 lg:gap-x-12">
          {SCREENS.map((s) => (
            <li key={s.href} className="border-b border-(--c-rule)">
              <Link href={s.href} className="group flex min-h-24 items-center justify-between gap-6 py-5">
                <span className="flex flex-col gap-1">
                  <span className="t-head text-[26px] transition-colors group-hover:text-(--g-accent)">{s.name}</span>
                  <span className="max-w-[48ch] text-[15px] text-(--c-muted)">{s.note}</span>
                </span>
                <svg aria-hidden viewBox="0 0 40 24" className="h-6 w-10 shrink-0 text-(--c-muted) transition-transform group-hover:translate-x-1 group-hover:text-(--g-accent)">
                  <path d="M0 12 H34 M26 4 L36 12 L26 20" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-[70ch] text-[14px] leading-relaxed text-(--c-muted)">
          Concept preview. Every number is sample data for a learner on day 3. Real-song titles are candidates from the curriculum map: their
          parts are not checked and they are not licensed, so no tabs or lyrics appear for them.
        </p>
      </section>
    </div>
  );
}
