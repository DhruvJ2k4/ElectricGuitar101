"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { CheckIcon, XIcon } from "lucide-react";
import access from "@/content/access/access.json";
import { FREE_LIBRARY_SONGS, SONGS } from "@/lib/curriculum";
import { PRICES, guessRegion, money, type Region, type Tier } from "@/lib/pricing";
import { updateProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** Where each entry point lands when the offer is closed (access.json paywallMoments). */
const MOMENTS: Record<string, { id: string; href: string; title: string }> = {
  taster: { id: "first-offer-taster", href: "/start", title: "Like that? Try it on your guitar." },
  lesson1: { id: "first-offer-lesson", href: "/today", title: "Day one, done." },
  wall: { id: "hard-paywall", href: "/library", title: "That's the Bedroom." },
  song: { id: "hard-paywall", href: "/library", title: "This song is in the paid plan." },
};

const paidSongs = Object.keys(SONGS).filter((id) => !FREE_LIBRARY_SONGS.includes(id)).length;

/**
 * Plan lines: only what a buyer could open today. A plan with nothing of its own
 * isn't shown, so Premium stays off the page until one of its features exists.
 */
const LINES: Record<Tier, string[]> = {
  basic: [`${paidSongs} more songs, part by part, then with drums and bass`],
  premium: [],
};
const PLANS = (Object.keys(LINES) as Tier[]).filter((t) => LINES[t].length > 0);

export function Paywall() {
  const params = useSearchParams();
  const from = params.get("from") ?? "wall";
  const m = MOMENTS[from] ?? MOMENTS.wall;
  const moment = access.paywallMoments.find((x) => x.id === m.id)!;
  const detected = useSyncExternalStore(
    () => () => {},
    guessRegion,
    () => "INTL" as Region,
  );
  const [override, setRegion] = useState<Region | null>(null);
  const region = override ?? detected;
  const [yearly, setYearly] = useState(true);
  const [chosen, setChosen] = useState<Tier | null>(null);
  useEffect(() => {
    updateProgress({ offerSeen: true });
  }, []);
  const P = PRICES[region];

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="flex h-16 items-center justify-end px-3 sm:px-6">
        {moment.closable && (
          <Link href={m.href} aria-label="Close" className="btn btn-icon text-(--c-muted) hover:text-(--c-text)">
            <XIcon aria-hidden className="size-6" />
          </Link>
        )}
      </header>
      <div className="mx-auto flex w-full max-w-[980px] flex-1 flex-col gap-8 px-5 pb-12">
        <div className="flex flex-col gap-3">
          <h1 className="t-display text-[44px] sm:text-[72px]">{m.title}</h1>
          <p className="max-w-[50ch] text-[17px] text-(--c-muted)">
            You can&apos;t buy a plan yet: payments are off, and nothing here will charge you. This is what the paid plan has today.
          </p>
        </div>

        <div role="radiogroup" aria-label="Billing" className="flex self-start rounded-full border border-(--c-rule-strong) bg-(--c-tolex)/70 p-1">
          {[
            { v: true, label: "Yearly" },
            { v: false, label: "Monthly" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={yearly === o.v}
              onClick={() => setYearly(o.v)}
              className={cn("min-h-11 rounded-full px-5 text-[15px]", yearly === o.v ? "bg-(--c-text) font-semibold text-(--c-ink)" : "text-(--c-muted)")}
            >
              {o.label}
            </button>
          ))}
        </div>

        <ul className={cn("grid gap-4", PLANS.length > 1 ? "md:grid-cols-2" : "max-w-[520px]")}>
          {PLANS.map((t) => {
            const f = P.founding[t];
            const now = yearly ? f.yearly : f.monthly;
            const smart = t === "basic";
            return (
              <li key={t} className={cn("flex flex-col gap-5 rounded-[24px] border p-6 sm:p-8", smart ? "border-(--g-accent) bg-(--c-tolex)/80" : "border-(--c-rule) bg-(--c-tolex)/50")}>
                <h2 className="t-head text-[26px]">{t === "basic" ? "Basic" : "Premium"}</h2>
                <p className="flex items-baseline gap-2">
                  <span className="t-mono text-[44px] leading-none font-semibold">{money(region, now)}</span>
                  <span className="text-[15px] text-(--c-muted)">/{yearly ? "year" : "month"}</span>
                </p>
                <ul className="flex flex-col gap-2.5">
                  {LINES[t].map((l) => (
                    <li key={l} className="flex gap-2.5 text-[15px]">
                      <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-(--g-accent)" />
                      {l}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => setChosen(t)} className={cn("btn mt-auto min-h-13 text-[17px]", smart ? "btn-primary" : "btn-quiet")}>
                  Choose {t === "basic" ? "Basic" : "Premium"}
                </button>
              </li>
            );
          })}
        </ul>

        {chosen && (
          <p role="status" className="rounded-[18px] border border-(--c-rule) p-4 text-[15px]">
            Payments aren&apos;t switched on yet, so nothing was charged.
          </p>
        )}

        <div className="flex flex-col items-center gap-2">
          <Link href={m.href} className="btn min-h-12 text-[16px] text-(--c-muted) hover:text-(--c-text)">
            {moment.closeLabel}
          </Link>
          <button type="button" onClick={() => setRegion(region === "IN" ? "INTL" : "IN")} className="min-h-11 text-[13px] text-(--c-muted) underline">
            Show prices in {region === "IN" ? "USD" : "INR"}
          </button>
        </div>
      </div>
    </div>
  );
}
