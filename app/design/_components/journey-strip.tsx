import Link from "next/link";
import { CheckIcon, LockIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { r2 } from "../_lib/music";

type NodeState = "done" | "today" | "locked";
interface JNode {
  day: number;
  title: string;
  state: NodeState;
  stage?: boolean;
}

// Sample learner on day 3. Lesson titles for days 4–5 come from content/lessons.
const NODES: JNode[] = [
  { day: 1, title: "Setup and tuning", state: "done" },
  { day: 2, title: "Open strings", state: "done" },
  { day: 3, title: "First frets", state: "today" },
  { day: 4, title: "Alternate picking", state: "locked" },
  { day: 5, title: "String crossing", state: "locked" },
  { day: 6, title: "Review day", state: "locked" },
  { day: 7, title: "Riff building", state: "locked" },
  { day: 8, title: "Riff at tempo", state: "locked" },
  { day: 9, title: "Review day", state: "locked" },
  { day: 10, title: "Monsoon Riff", state: "locked", stage: true },
];

/** Compact journey: the next ten days, ending at the next song stage. */
export function JourneyStrip({ className }: { className?: string }) {
  const step = 112;
  const w = step * (NODES.length - 1) + 160;
  const yFor = (i: number) => r2(56 + Math.sin(i * 0.9) * 14);
  const d = NODES.map((_, i) => `${i === 0 ? "M" : "L"}${60 + i * step} ${yFor(i)}`).join(" ");
  const doneUntil = NODES.findIndex((n) => n.state === "today");
  const dDone = NODES.slice(0, doneUntil + 1)
    .map((_, i) => `${i === 0 ? "M" : "L"}${60 + i * step} ${yFor(i)}`)
    .join(" ");

  return (
    <section aria-labelledby="journey-title" className={cn("panel overflow-hidden", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-5">
        <h2 id="journey-title" className="t-head text-[20px]">
          Journey
        </h2>
        <p className="text-[14px] text-(--c-muted)">
          Next stage: <span className="text-(--c-text)">Monsoon Riff</span>, around day 10
        </p>
      </div>
      <div className="scrollbar-none overflow-x-auto">
        <ol className="relative" style={{ width: w, height: 168 }}>
          <svg aria-hidden className="absolute inset-0" width={w} height={168}>
            <path d={d} fill="none" stroke="#3a3640" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
            <path d={dDone} fill="none" stroke="var(--g-accent)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {NODES.map((n, i) => {
            const x = 60 + i * step;
            const y = yFor(i);
            const size = n.stage ? 64 : n.state === "today" ? 44 : 32;
            const inner = (
              <>
                <span
                  className={cn(
                    "relative flex items-center justify-center rounded-full",
                    n.state === "done" && "bg-(--g-accent) text-[#140a00]",
                    n.state === "today" && "border-2 border-(--g-accent) bg-(--c-ink) text-(--c-text)",
                    n.state === "locked" && !n.stage && "border border-dashed border-(--c-rule-strong) bg-(--c-ink) text-(--c-muted)",
                    n.stage && "border-2 border-(--c-text)/60 bg-[radial-gradient(circle_at_50%_35%,#2a2630,#0e0d11)] text-(--c-text)",
                  )}
                  style={{ width: size, height: size }}
                >
                  {n.state === "today" && (
                    <span aria-hidden className="absolute inset-[-7px] rounded-full motion-safe:animate-ping border border-(--g-accent) opacity-40 [animation-duration:2.4s]" />
                  )}
                  {n.state === "done" && <CheckIcon aria-hidden className="size-4" strokeWidth={3} />}
                  {n.state === "today" && <span className="t-mono text-[14px] font-bold">{n.day}</span>}
                  {n.state === "locked" && !n.stage && <LockIcon aria-hidden className="size-3.5" />}
                  {n.stage && (
                    <svg aria-hidden viewBox="0 0 24 24" className="size-7">
                      <path d="M4 20 L8 9 L12 14 L16 6 L20 20 Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                      <circle cx="16" cy="4" r="1.6" fill="var(--g-accent)" />
                    </svg>
                  )}
                </span>
                <span className="mt-2 flex flex-col items-center text-center">
                  <span className="t-mono text-[12px] text-(--c-muted)">Day {n.day}</span>
                  <span className={cn("text-[13px] leading-tight", n.state === "today" || n.stage ? "font-semibold text-(--c-text)" : "text-(--c-muted)")}>
                    {n.title}
                  </span>
                  <span className="sr-only">
                    {n.state === "done" ? ", done" : n.state === "today" ? ", today" : ", locked"}
                    {n.stage ? ", song stage" : ""}
                  </span>
                </span>
              </>
            );
            return (
              <li
                key={n.day}
                className="absolute flex w-[104px] -translate-x-1/2 flex-col items-center"
                style={{ left: x, top: y - size / 2 }}
              >
                {n.state === "today" ? (
                  <Link href="/design/lesson" className="flex flex-col items-center rounded-xl">
                    {inner}
                  </Link>
                ) : (
                  inner
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-(--c-rule) px-5 py-3 text-[13px] text-(--c-muted)">
        <span>Stage tiers:</span>
        <span>
          <span className="text-(--c-text)">Slow</span> 60% opens the next region
        </span>
        <span>
          <span className="text-(--c-text)">Steady</span> 80%
        </span>
        <span>
          <span className="text-(--c-text)">Stage</span> full tempo
        </span>
      </div>
    </section>
  );
}
