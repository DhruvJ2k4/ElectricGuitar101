"use client";

import { useEffect, useRef } from "react";
import { WORLDS, type WorldId } from "../../_theme/worlds";
import { usePrefersReducedMotion } from "../../_lib/hooks";
import { cn } from "@/lib/utils";
import { createRenderer } from "./renderers";

/**
 * A world's living background on a 2D canvas. Pauses when the tab is hidden or
 * the canvas is off screen, caps device pixel ratio, and draws a single still
 * frame when the user prefers reduced motion.
 */
export function WorldCanvas({
  world,
  mode = "full",
  className,
}: {
  world: WorldId;
  mode?: "full" | "mini";
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const kind = WORLDS[world].background;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    const renderer = createRenderer(kind, mode);
    const dprCap = mode === "mini" ? 1 : 1.5;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let t = 0;
    let visible = document.visibilityState === "visible";
    let onScreen = true;
    const minFrame = 1 / (renderer.fps ?? 60);

    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderer.resize(w, h);
      // Warm up so particles are spread out, then draw a frame.
      if (reduced) {
        for (let i = 0; i < 40; i++) renderer.frame(ctx, 1 / 30, (t += 1 / 30));
      }
      renderer.frame(ctx, 0, t);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc >= minFrame - 0.002) {
        t += acc;
        renderer.frame(ctx, acc, t);
        acc = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      const run = visible && onScreen && !reduced;
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    size();
    const ro = new ResizeObserver(() => size());
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      sync();
    });
    io.observe(canvas);
    const onVis = () => {
      visible = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    sync();

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [kind, mode, reduced]);

  return <canvas ref={ref} aria-hidden className={cn("block h-full w-full", className)} />;
}
