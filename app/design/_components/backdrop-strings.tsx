"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion, useEnergy } from "../_lib/hooks";

/**
 * Six faint strings across the bottom of the living background. They stay
 * still until a UI sound plays, then shiver and glow with it, and settle.
 */
export function BackdropStrings() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathsRef = useRef<(SVGPathElement | null)[]>([]);
  const energy = useRef(0);
  const raf = useRef(0);
  const reduced = usePrefersReducedMotion();

  const draw = (t: number) => {
    const e = energy.current;
    pathsRef.current.forEach((p, i) => {
      if (!p) return;
      const y = 40 + i * 14;
      const amp = e * (6 - i * 0.6) * (reduced ? 0 : 1);
      const w = 1000;
      let d = `M0 ${y}`;
      const segs = 32;
      for (let s = 1; s <= segs; s++) {
        const x = (s / segs) * w;
        const env = Math.sin((Math.PI * x) / w);
        const yy = y + amp * env * Math.sin(t * (28 + i * 7) + i) * Math.cos((x / w) * (2 + i) * 0.5);
        d += ` L${x.toFixed(1)} ${yy.toFixed(2)}`;
      }
      p.setAttribute("d", d);
      p.style.opacity = String(0.05 + e * 0.5);
    });
  };

  useEffect(() => {
    draw(0);
    return () => cancelAnimationFrame(raf.current);
    // draw only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEnergy((amount) => {
    energy.current = Math.min(1, energy.current + amount * 0.6);
    if (raf.current) return;
    const start = performance.now();
    const loop = (now: number) => {
      energy.current *= 0.955;
      draw((now - start) / 1000);
      if (energy.current > 0.004) raf.current = requestAnimationFrame(loop);
      else {
        energy.current = 0;
        draw(0);
        raf.current = 0;
      }
    };
    raf.current = requestAnimationFrame(loop);
  });

  return (
    <svg
      ref={svgRef}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-[6vh] -z-[1] h-[22vh] w-full"
      viewBox="0 0 1000 130"
      preserveAspectRatio="none"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          ref={(el) => {
            pathsRef.current[i] = el;
          }}
          fill="none"
          stroke={i < 3 ? "var(--c-steel)" : "var(--g-accent)"}
          strokeWidth={0.6 + i * 0.28}
          vectorEffect="non-scaling-stroke"
          style={{ opacity: 0.05 }}
        />
      ))}
    </svg>
  );
}
