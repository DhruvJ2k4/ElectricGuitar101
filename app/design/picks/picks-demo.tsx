"use client";

import { useState } from "react";
import { PickBadge, PICK_TIERS, type PickTier } from "../_components/pick-badge";
import { PickReveal } from "../_components/pick-reveal";

const TIERS: PickTier[] = [1, 2, 3, 4, 5];

/** Demo route: the five pick tiers and the lesson-end reveal, to play with. */
export function PicksDemo() {
  const [reveal, setReveal] = useState<PickTier | null>(null);
  const [first, setFirst] = useState(false);
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-5 pb-14 sm:px-6 lg:px-10 lg:pt-10">
      <h1 className="t-display text-[48px] sm:text-[72px]">Pick badges</h1>
      <p className="mt-1 max-w-[56ch] text-[16px] text-(--c-muted)">Every badge is a guitar pick. The material is the tier. Titanium and glowing tube stay drawn until their photos arrive.</p>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {TIERS.map((t) => (
          <li key={t} className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => setReveal(t)}
              aria-label={`Play the reveal for a ${PICK_TIERS[t].material.toLowerCase()} pick`}
              className="w-[120px] rounded-2xl p-2 sm:w-[150px]"
            >
              <PickBadge tier={t} />
            </button>
            <p className="mt-3 text-[16px] font-semibold">{PICK_TIERS[t].material}</p>
            <p className="text-[14px] text-(--c-muted)">
              Tier {t} · {PICK_TIERS[t].rarity}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-(--c-rule) pt-6">
        <button type="button" onClick={() => setReveal(1)} className="btn btn-primary">
          Play the lesson-end reveal
        </button>
        <label className="flex min-h-11 items-center gap-2 text-[15px]">
          <input type="checkbox" checked={first} onChange={(e) => setFirst(e.target.checked)} className="size-5 accent-(--g-accent)" />
          After lesson 1 (asks to save progress)
        </label>
      </div>
      <PickReveal open={reveal !== null} tier={reveal ?? 1} name="First frets" minutes={23} firstLesson={first} onClose={() => setReveal(null)} doneHref="/design/picks" />
    </div>
  );
}
