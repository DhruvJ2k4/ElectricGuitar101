import { CheckIcon, LockIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// From docs/game-design.md 5b. Earned state is sample data for a learner on day 3.
const BADGES = [
  { name: "First tuning by ear", how: "Tune all six strings by ear, then confirm with the tuner." },
  { name: "First riff verified", how: "Pass a riff check with the app listening.", earned: "Sample: earned 19 Dec · Low E Stomp" },
  { name: "7-day streak", how: "Practise 7 days in a row. Your rest day and the weekly freeze don't break it." },
  { name: "First stage cleared", how: "Clear the Slow tier of a milestone song." },
  { name: "10 hours played", how: "Reach 10 hours of playing time in lessons." },
  { name: "First clean palm-muted chug", how: "Pass the palm-muting check in L2." },
  { name: "Fixed your hum", how: "Find and fix a hum or buzz from your rig." },
];

export function BadgesGrid() {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {BADGES.map((b) => (
        <li
          key={b.name}
          className={cn(
            "flex flex-col gap-1 rounded-lg p-3 text-sm",
            b.earned ? "border-2 border-neutral-100 bg-neutral-800" : "border border-dashed border-neutral-600",
          )}
        >
          <span className="flex items-center gap-1.5 text-xs font-mono">
            {b.earned ? <CheckIcon aria-hidden className="size-4" /> : <LockIcon aria-hidden className="size-4" />}
            {b.earned ? "Earned" : "Locked"}
          </span>
          <span className="font-semibold">{b.name}</span>
          <span className="text-xs text-neutral-300">{b.earned ?? `How to earn: ${b.how}`}</span>
        </li>
      ))}
    </ul>
  );
}
