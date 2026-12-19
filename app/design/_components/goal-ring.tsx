"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { r2 } from "../_lib/music";
import { GUITARS, type GuitarType } from "../_theme/guitars";

/** Daily goal ring. Fills only with playing minutes. Painted in the guitar's finish. */
export function GoalRing({
  minutes,
  goal,
  guitar,
  size = 168,
}: {
  minutes: number;
  goal: number;
  guitar: GuitarType;
  size?: number;
}) {
  const id = useId().replace(/:/g, "");
  const reduced = usePrefersReducedMotion();
  const g = GUITARS[guitar];
  const r = 70;
  const c = r2(2 * Math.PI * r);
  const frac = Math.min(1, minutes / goal);
  const ticks = Array.from({ length: goal }, (_, i) => i);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 180 180" width={size} height={size} role="img" aria-label={`Daily goal: ${minutes} of ${goal} playing minutes`}>
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={g.finishStops[0]} />
            <stop offset="0.6" stopColor={g.finishStops[1]} />
            <stop offset="1" stopColor={g.finishStops[2]} />
          </linearGradient>
          <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        {/* minute ticks, like a dial */}
        {ticks.map((i) => {
          const a = (i / goal) * Math.PI * 2 - Math.PI / 2;
          const on = i < minutes;
          return (
            <line
              key={i}
              x1={r2(90 + Math.cos(a) * 84)}
              y1={r2(90 + Math.sin(a) * 84)}
              x2={r2(90 + Math.cos(a) * 89)}
              y2={r2(90 + Math.sin(a) * 89)}
              stroke={on ? g.accent : "#3a3640"}
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}
        <circle cx="90" cy="90" r={r} fill="none" stroke="#25222a" strokeWidth="12" />
        <motion.circle
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke={`url(#${id}-g)`}
          strokeWidth="12"
          strokeLinecap="round"
          transform="rotate(-90 90 90)"
          filter={`url(#${id}-glow)`}
          opacity={0.6}
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduced ? r2(c * (1 - frac)) : c }}
          animate={{ strokeDashoffset: r2(c * (1 - frac)) }}
          transition={{ duration: reduced ? 0 : 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
        <motion.circle
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke={`url(#${id}-g)`}
          strokeWidth="12"
          strokeLinecap="round"
          transform="rotate(-90 90 90)"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduced ? r2(c * (1 - frac)) : c }}
          animate={{ strokeDashoffset: r2(c * (1 - frac)) }}
          transition={{ duration: reduced ? 0 : 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="t-mono text-[34px] leading-none font-semibold">
          {minutes}
          <span className="text-[18px] text-(--c-muted)">/{goal}</span>
        </span>
        <span className="mt-1 text-[13px] text-(--c-muted)">playing min</span>
      </div>
    </div>
  );
}
