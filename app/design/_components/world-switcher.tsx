"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRightIcon } from "lucide-react";
import { WORLDS, WORLD_ORDER, worldVars, type WorldId } from "../_theme/worlds";
import { LIBRARY } from "../_data/library";
import { pluck } from "../_lib/audio";
import { WorldCanvas } from "./world-canvas/world-canvas";
import { WorldTitle } from "./world-title";
import { cn } from "@/lib/utils";

// Each world answers with its own open chord root when you pick it.
const WORLD_NOTE: Record<WorldId, number> = {
  "bombay-fuzz": 146.83,
  arena: 110,
  iron: 82.41,
  "juke-joint": 110,
  "fuzz-zine": 196,
};

export function WorldSwitcher() {
  const [active, setActive] = useState<WorldId>("bombay-fuzz");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const w = WORLDS[active];
  const songs = LIBRARY[active].slice(0, 3);

  const select = (id: WorldId) => {
    setActive(id);
    pluck(WORLD_NOTE[id], { gain: 0.35, tone: 0.5 });
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + WORLD_ORDER.length) % WORLD_ORDER.length;
    select(WORLD_ORDER[next]);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Genre worlds" className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 pb-3 lg:mx-0 lg:px-0">
        {WORLD_ORDER.map((id, i) => {
          const wd = WORLDS[id];
          const on = id === active;
          return (
            <button
              key={id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`wtab-${id}`}
              aria-selected={on}
              aria-controls="world-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => select(id)}
              onKeyDown={(e) => onKey(e, i)}
              style={worldVars(id)}
              className={cn(
                "relative min-h-12 shrink-0 rounded-full px-4 text-[17px] whitespace-nowrap transition-colors",
                on ? "bg-(--w-accent) text-(--w-on-accent)" : "text-(--c-muted) hover:text-(--c-text)",
              )}
            >
              <span className="t-world" style={{ ...wd.displayStyle, lineHeight: 1 }}>
                {wd.name}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="world-panel"
        role="tabpanel"
        aria-labelledby={`wtab-${active}`}
        data-world={active}
        style={worldVars(active)}
        className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-(--w-bg) text-(--w-ink)"
      >
        <div className="absolute inset-0 -z-10">
          <WorldCanvas key={active} world={active} />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--w-bg)_0%,color-mix(in_oklab,var(--w-bg)_75%,transparent)_45%,transparent_80%)]" />
          <div className="absolute inset-0 bg-(--w-bg)/55 lg:hidden" />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="grid min-h-[420px] gap-8 p-6 sm:p-10 lg:min-h-[460px] lg:grid-cols-[1.2fr_1fr] lg:items-end"
          >
            <div className="flex flex-col justify-end gap-4">
              <p className="text-[15px] font-medium text-(--w-ink)">{w.genre}</p>
              <WorldTitle world={active} className="text-[64px] sm:text-[88px]" />
              <p className="max-w-[44ch] text-[17px] leading-relaxed text-(--w-ink)/90">{w.blurb}</p>
              <Link
                href={`/design/library/${active}`}
                className="btn btn-primary mt-2 self-start"
                style={{ ["--btn-bg" as string]: "var(--w-accent)", ["--btn-fg" as string]: "var(--w-on-accent)" }}
              >
                Open {w.name}
                <ArrowUpRightIcon aria-hidden className="size-4" />
              </Link>
            </div>
            <ol className="flex flex-col self-end rounded-2xl bg-(--w-bg)/70 p-2 backdrop-blur-sm" aria-label={`First songs in ${w.name}`}>
              {songs.map((s, i) => (
                <li key={s.title} className="flex items-baseline gap-4 px-3 py-3">
                  <span className="t-mono w-5 text-[13px] text-(--w-muted)">{i + 1}</span>
                  <span className="flex flex-col">
                    <span className="text-[17px] font-semibold">{s.title}</span>
                    <span className="text-[14px] text-(--w-muted)">
                      {s.by}
                      {s.licence === "candidate" ? ", candidate" : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
