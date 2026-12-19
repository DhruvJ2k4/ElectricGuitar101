"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../_lib/hooks";

export interface CoachStep {
  /** Matches a `data-tour` attribute on the page. */
  target: string;
  title: string;
  body: string;
}

/**
 * A short guided tour. Dims the page, rings one part at a time and explains it
 * in a line or two. Non-blocking: the ringed part stays usable so you can try it.
 * Esc ends the tour; focus moves to each step's card.
 */
export function CoachMarks({ steps, open, onClose }: { steps: CoachStep[]; open: boolean; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [vp, setVp] = useState({ w: 1440, h: 900 });
  const card = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const step = steps[i];

  const close = () => {
    onClose();
    setI(0);
    setRect(null);
  };


  useEffect(() => {
    if (!open) return;
    const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    let raf = 0;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setRect({ x: r.left, y: r.top, w: r.width, h: r.height });
      setVp({ w: window.innerWidth, h: window.innerHeight });
    };
    // Follow the element while the smooth scroll settles, then on scroll/resize.
    const start = performance.now();
    const follow = () => {
      measure();
      if (performance.now() - start < 700) raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
    const onMove = () => requestAnimationFrame(measure);
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    const focusId = window.setTimeout(() => card.current?.focus(), 60);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(focusId);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, [open, step, reduced]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!open || !rect) return null;
  const pad = 8;
  const below = rect.y + rect.h + 230 < vp.h || rect.y < 240;
  const cardW = Math.min(340, vp.w - 32);
  const left = Math.max(16, Math.min(vp.w - cardW - 16, rect.x + rect.w / 2 - cardW / 2));
  const last = i === steps.length - 1;

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <div
        aria-hidden
        className="absolute rounded-[20px] ring-2 ring-(--g-accent) motion-safe:transition-[left,top,width,height] motion-safe:duration-300"
        style={{
          left: rect.x - pad,
          top: rect.y - pad,
          width: rect.w + pad * 2,
          height: rect.h + pad * 2,
          boxShadow: "0 0 0 9999px rgba(5,4,7,0.74)",
        }}
      />
      <div
        ref={card}
        role="dialog"
        aria-labelledby="coach-title"
        aria-describedby="coach-body"
        tabIndex={-1}
        className="pointer-events-auto absolute rounded-2xl border border-(--c-rule-strong) bg-(--c-tolex-2) p-4 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.95)] outline-none motion-safe:transition-[top,bottom,left] motion-safe:duration-300"
        style={{
          width: cardW,
          left,
          ...(below ? { top: Math.min(vp.h - 200, rect.y + rect.h + pad + 12) } : { bottom: vp.h - rect.y + pad + 12 }),
        }}
      >
        <p className="t-mono text-[12px] text-(--c-muted)">
          {i + 1} of {steps.length}
        </p>
        <h2 id="coach-title" className="t-head mt-1 text-[20px]">
          {step.title}
        </h2>
        <p id="coach-body" className="mt-1.5 text-[15px] leading-snug text-(--c-muted)">
          {step.body}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={close} className="btn px-2 text-[14px] text-(--c-muted) hover:text-(--c-text)">
            {last ? "Close" : "Skip tour"}
          </button>
          <div className="flex gap-2">
            {i > 0 && (
              <button type="button" onClick={() => setI(i - 1)} className="btn btn-quiet text-[14px]">
                Back
              </button>
            )}
            <button type="button" onClick={() => (last ? close() : setI(i + 1))} className="btn btn-primary text-[14px]">
              {last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
