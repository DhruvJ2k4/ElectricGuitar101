"use client";

import { useState } from "react";
import { CheckIcon, CircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Placeholder, WfButton } from "./wf";

// Target tempo is a placeholder until the arrangement is written.
const TARGET_BPM = 80;
const tiers = [
  { id: "slow", name: "Slow", pct: 0.6, reward: "Opens the next region (L2)" },
  { id: "steady", name: "Steady", pct: 0.8, reward: "Badge. Optional, never blocks you" },
  { id: "stage", name: "Stage", pct: 1, reward: "Badge. Full tempo" },
] as const;
type TierId = (typeof tiers)[number]["id"];

export function StageTiers() {
  const [tier, setTier] = useState<TierId>("slow");
  const [cleared, setCleared] = useState<Partial<Record<TierId, "verified" | "self-checked">>>({});
  const current = tiers.find((t) => t.id === tier)!;

  return (
    <div className="flex flex-col gap-4">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Pick a tier</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {tiers.map((t) => {
            const done = cleared[t.id];
            return (
              <label
                key={t.id}
                className={cn(
                  "flex min-h-11 cursor-pointer flex-col gap-1 rounded-lg border p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-neutral-50",
                  tier === t.id ? "border-2 border-neutral-100 bg-neutral-800" : "border-neutral-700",
                )}
              >
                <input
                  type="radio"
                  name="tier"
                  value={t.id}
                  checked={tier === t.id}
                  onChange={() => setTier(t.id)}
                  className="sr-only"
                />
                <span className="flex items-center justify-between font-semibold">
                  {t.name}
                  <span className="font-mono text-sm">{Math.round(TARGET_BPM * t.pct)} BPM</span>
                </span>
                <span className="text-xs text-neutral-400">{Math.round(t.pct * 100)}% of target tempo</span>
                <span className="text-xs text-neutral-300">{t.reward}</span>
                <span className="mt-1 flex items-center gap-1 text-xs">
                  {done ? <CheckIcon aria-hidden className="size-4" /> : <CircleIcon aria-hidden className="size-4" />}
                  {done ? `Cleared · ${done}` : "Not cleared yet"}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <Placeholder label="Arrangement (tab) with play-along" className="min-h-40">
        Monsoon Riff at {Math.round(TARGET_BPM * current.pct)} BPM, count-in, loop a bar
      </Placeholder>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Wireframe only: simulate clearing this tier">
        <span className="w-full text-xs text-neutral-400">Wireframe only: simulate clearing {current.name}</span>
        <WfButton variant="primary" onClick={() => setCleared((c) => ({ ...c, [tier]: "verified" }))}>
          Play it, app listens
        </WfButton>
        <WfButton onClick={() => setCleared((c) => ({ ...c, [tier]: "self-checked" }))}>No mic: self-check</WfButton>
      </div>

      {cleared[tier] ? (
        <div aria-live="polite" className="flex flex-col gap-2 rounded-lg border-2 border-neutral-100 p-3 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <CheckIcon aria-hidden className="size-5" /> {current.name} cleared · {cleared[tier]}
          </p>
          <Placeholder label="Replay of your take (kept on this device)" className="min-h-12" />
          <p className="text-neutral-300">Stamp: first heard on day 9 (sample)</p>
        </div>
      ) : null}
    </div>
  );
}
