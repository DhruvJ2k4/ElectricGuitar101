"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True when the user asked for reduced motion. False during SSR. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * rAF loop that pauses when the tab is hidden or the element is off screen.
 * `step` receives seconds since the last frame (clamped) and total seconds.
 */
export function useFrameLoop(
  step: (dt: number, t: number) => void,
  opts: { enabled?: boolean; target?: React.RefObject<Element | null> } = {},
) {
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  const enabled = opts.enabled ?? true;
  const target = opts.target;

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let last = performance.now();
    let total = 0;
    let visible = true;
    let onScreen = true;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      total += dt;
      stepRef.current(dt, total);
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      const shouldRun = visible && onScreen;
      if (shouldRun && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!shouldRun && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const onVis = () => {
      visible = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    let io: IntersectionObserver | null = null;
    const el = target?.current;
    if (el && "IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        sync();
      });
      io.observe(el);
    }
    visible = document.visibilityState === "visible";
    sync();
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
  }, [enabled, target]);
}

/** Subscribe to UI sound energy (plucks, clicks) for reactive visuals. */
export function useEnergy(onEnergy: (amount: number) => void) {
  const ref = useRef(onEnergy);
  useEffect(() => {
    ref.current = onEnergy;
  });
  useEffect(() => {
    const h = (e: Event) => ref.current((e as CustomEvent<number>).detail ?? 0.5);
    window.addEventListener("eg:energy", h);
    return () => window.removeEventListener("eg:energy", h);
  }, []);
}
