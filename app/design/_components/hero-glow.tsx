"use client";

import { useRef } from "react";
import { useEnergy, usePrefersReducedMotion } from "../_lib/hooks";

/**
 * The light behind the signature strings: a warm amp glow that flares when a
 * string is plucked and settles back. Part of the strings' hero moment.
 */
export function HeroGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const level = useRef(0);
  const raf = useRef(0);
  const reduced = usePrefersReducedMotion();

  useEnergy((amount) => {
    if (reduced) return;
    level.current = Math.min(1, level.current + amount * 0.5);
    if (raf.current) return;
    const loop = () => {
      level.current *= 0.94;
      if (ref.current) ref.current.style.opacity = String(0.55 + level.current * 0.45);
      if (ref.current) ref.current.style.transform = `scale(${1 + level.current * 0.06})`;
      raf.current = level.current > 0.01 ? requestAnimationFrame(loop) : 0;
    };
    raf.current = requestAnimationFrame(loop);
  });

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div
        ref={ref}
        className="absolute inset-0 origin-bottom"
        style={{
          opacity: 0.55,
          background: [
            "radial-gradient(60% 46% at 50% 82%, color-mix(in oklab, var(--g-accent) 46%, transparent), transparent 72%)",
            "radial-gradient(34% 30% at 26% 90%, rgba(255,70,30,0.35), transparent 70%)",
            "radial-gradient(30% 26% at 80% 88%, rgba(255,120,40,0.22), transparent 70%)",
          ].join(","),
        }}
      />
      {/* Fine grille-cloth weave, only where the glow is */}
      <div
        className="absolute inset-x-0 bottom-0 h-[70%] opacity-[0.18] [mask-image:radial-gradient(60%_70%_at_50%_100%,black,transparent)]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,220,170,0.35) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(255,220,170,0.28) 0 1px, transparent 1px 4px)",
        }}
      />
    </div>
  );
}
