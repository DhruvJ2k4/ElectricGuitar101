"use client";

import Link from "next/link";
import { HeroGlow } from "../../design/_components/hero-glow";
import { PluckStrings } from "../../design/_components/pluck-strings";
import { Wordmark } from "../../design/_components/shell";
import { useProgress } from "@/lib/progress";

export function Landing() {
  const p = useProgress();
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8">
        <Wordmark />
        {p.onboarded && (
          <Link href="/today" className="inline-flex min-h-11 items-center px-3 text-[14px] text-(--c-muted) hover:text-(--c-text)">
            Open Today
          </Link>
        )}
      </header>
      <section aria-labelledby="hero-title" className="relative isolate flex flex-1 flex-col pt-6 sm:pt-12 lg:justify-between">
        <HeroGlow />
        <div className="mx-auto grid w-full max-w-[1320px] gap-6 px-4 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
          <h1 id="hero-title" className="t-display text-[54px] sm:text-[88px] lg:text-[118px]">
            Plug in.
            <br />
            Play something real today.
          </h1>
          <div className="flex max-w-[44ch] flex-col gap-5 pb-3 text-[17px] leading-relaxed text-(--c-muted)">
            <p>
              <span className="text-(--c-text)">Daily electric guitar lessons on your own guitar and amp.</span> About 20 minutes, mostly playing.
              Sore fingertips and buzzing are normal at first, so the lessons plan for them.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {p.onboarded ? (
                <Link href="/today" className="btn btn-primary min-h-13 px-7 text-[17px]">
                  Continue
                </Link>
              ) : (
                <Link href="/start" className="btn btn-primary min-h-13 px-7 text-[17px]">
                  Start with my guitar
                </Link>
              )}
              <Link href="/taster" className="btn btn-quiet min-h-13 px-6 text-[16px]">
                Try it first, no guitar needed
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-10 pb-10 lg:mt-6">
          <PluckStrings height={260} introStrum label="Playable strings: tap or drag to strum" className="mx-auto max-w-[1600px]" />
        </div>
      </section>
    </div>
  );
}
