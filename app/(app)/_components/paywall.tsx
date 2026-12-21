"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { CheckIcon, XIcon } from "lucide-react";
import access from "@/content/access/access.json";
import { PRICES, guessRegion, money, type Region, type Tier } from "@/lib/pricing";
import { updateProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** Where each entry point lands when the offer is closed (access.json paywallMoments). */
const MOMENTS: Record<string, { id: string; href: string; title: string }> = {
  taster: { id: "first-offer-taster", href: "/start", title: "Like that? There's a whole stage of it." },
  lesson1: { id: "first-offer-lesson", href: "/today", title: "Day one, done." },
  wall: { id: "hard-paywall", href: "/library", title: "The Garage is next." },
  song: { id: "hard-paywall", href: "/library", title: "This song is in the full plan." },
};

// Plan lines: one honest line per thing that differs (wording is a placeholder for Dhruv's review).
const LINES: Record<Tier, string[]> = {
  basic: ["The whole journey, Bedroom to Stage", "Every Library song, all three tempos", "Your best take saved per song", "Tone presets for your amp"],
  premium: ["Everything in Basic", "Coach feedback on every note you play", "Every take kept, so you can hear progress", "Match the tone of a song on your rig"],
};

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
            Founding price while seats last. Yearly is a one-time pass with a full refund in the first 7 days.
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

        <ul className="grid gap-4 md:grid-cols-2">
          {(["basic", "premium"] as Tier[]).map((t) => {
            const f = P.founding[t];
            const r = P.regular[t];
            const now = yearly ? f.yearly : f.monthly;
            const was = yearly ? r.yearly : r.monthly;
            const smart = t === "basic";
            return (
              <li key={t} className={cn("flex flex-col gap-5 rounded-[24px] border p-6 sm:p-8", smart ? "border-(--g-accent) bg-(--c-tolex)/80" : "border-(--c-rule) bg-(--c-tolex)/50")}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="t-head text-[26px]">{t === "basic" ? "Basic" : "Premium"}</h2>
                  {smart && <span className="rounded-full border border-(--g-accent) px-3 py-1 text-[13px] font-semibold text-(--g-accent)">Most learners pick this</span>}
                </div>
                <p className="flex items-baseline gap-2">
                  <span className="t-mono text-[44px] leading-none font-semibold">{money(region, now)}</span>
                  <span className="text-[15px] text-(--c-muted)">/{yearly ? "year" : "month"}</span>
                  <s className="ml-1 text-[15px] text-(--c-muted)">{money(region, was)}</s>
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
            Payments aren&apos;t switched on yet, so nothing was charged. You&apos;re early: this preview is for testing the flow.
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
