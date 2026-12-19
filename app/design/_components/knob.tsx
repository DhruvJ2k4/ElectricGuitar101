"use client";

import { useEffect, useId, useRef } from "react";
import { tick } from "../_lib/audio";
import { r2 } from "../_lib/music";
import { cn } from "@/lib/utils";

const SWEEP = 270; // degrees, like most amp pots
const START = -135;

export interface KnobProps {
  label: string;
  value: number;
  onChange?: (v: number) => void;
  min?: number;
  max?: number;
  /** Arrow-key step. */
  step?: number;
  /** Snap to whole numbers with a click, like a stepped pot. */
  detents?: boolean;
  size?: number;
  variant?: "amp" | "pedal" | "guitar";
  /** Display only (e.g. a lesson's suggested setting). */
  readOnly?: boolean;
  valueText?: string;
  className?: string;
  hideLabel?: boolean;
}

/**
 * A knob that turns like a real one. Drag up/down (or left/right) anywhere on it,
 * or grab the outer ring and turn it round. Mouse wheel and arrow keys work too;
 * Page Up/Down jump by 2, Home/End go to the stops. Shift drags finely.
 */
export function Knob({
  label,
  value,
  onChange,
  min = 0,
  max = 10,
  step = 0.5,
  detents = false,
  size = 76,
  variant = "amp",
  readOnly = false,
  valueText,
  className,
  hideLabel = false,
}: KnobProps) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const valRef = useRef(value);
  const drag = useRef<{ mode: "linear" | "rotate"; x: number; y: number; v: number; angle: number } | null>(null);
  useEffect(() => {
    valRef.current = value;
  }, [value]);

  const range = max - min;
  const frac = (value - min) / range;
  const angle = START + frac * SWEEP;

  const commit = (raw: number) => {
    let v = Math.max(min, Math.min(max, raw));
    if (detents) v = Math.round(v);
    else v = Math.round(v * 10) / 10;
    const prev = valRef.current;
    if (v === prev) return;
    // Click on every whole number crossed, as a real stepped pot would.
    if (Math.floor(v) !== Math.floor(prev) || detents) tick(detents ? 0.14 : 0.07);
    valRef.current = v;
    onChange?.(v);
  };

  // Wheel needs a non-passive listener to stop the page scrolling while turning.
  useEffect(() => {
    const el = ref.current;
    if (!el || readOnly) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      commit(valRef.current + dir * (detents ? 1 : step));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // commit reads refs and stable props
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly, detents, step, min, max]);

  const centre = () => {
    const r = ref.current!.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.width / 2, rad: r.width / 2 };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (readOnly) return;
    e.preventDefault();
    ref.current?.focus();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const { cx, cy, rad } = centre();
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    drag.current = {
      mode: dist > rad * 0.72 ? "rotate" : "linear",
      x: e.clientX,
      y: e.clientY,
      v: valRef.current,
      angle: Math.atan2(e.clientY - cy, e.clientX - cx),
    };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const fine = e.shiftKey ? 0.25 : 1;
    if (d.mode === "linear") {
      const delta = (d.y - e.clientY + (e.clientX - d.x)) / 240;
      commit(d.v + delta * range * fine);
    } else {
      const { cx, cy } = centre();
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      let da = a - d.angle;
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      d.angle = a;
      d.v += ((da * 180) / Math.PI / SWEEP) * range * fine;
      d.v = Math.max(min, Math.min(max, d.v));
      commit(d.v);
    }
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (readOnly) return;
    const s = detents ? 1 : step;
    const map: Record<string, number> = {
      ArrowUp: s,
      ArrowRight: s,
      ArrowDown: -s,
      ArrowLeft: -s,
      PageUp: range / 5,
      PageDown: -range / 5,
    };
    if (e.key in map) {
      e.preventDefault();
      commit(valRef.current + map[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      commit(min);
    } else if (e.key === "End") {
      e.preventDefault();
      commit(max);
    }
  };

  const ticks = Array.from({ length: 11 }, (_, i) => i);
  const display = Number.isInteger(value) ? String(value) : value.toFixed(1);

  const cap =
    variant === "pedal" ? (
      <>
        <circle cx="50" cy="50" r="27" fill={`url(#${id}-pedal)`} stroke="#000" strokeOpacity="0.5" />
        <circle cx="50" cy="50" r="27" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="3" strokeDasharray="1.2 2" />
        <rect x="48.4" y="25" width="3.2" height="16" rx="1.6" fill="#111" />
      </>
    ) : variant === "guitar" ? (
      <>
        <circle cx="50" cy="50" r="28" fill={`url(#${id}-guitar)`} stroke="#000" strokeOpacity="0.4" />
        <circle cx="50" cy="50" r="20" fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="1" />
        <rect x="48.8" y="24" width="2.4" height="12" rx="1.2" fill="#1a1a1a" />
      </>
    ) : (
      <>
        <circle cx="50" cy="50" r="32" fill="#0b0b0d" />
        <circle cx="50" cy="50" r="31" fill="none" stroke="#2c2a30" strokeWidth="4" strokeDasharray="1.4 1.6" />
        <circle cx="50" cy="50" r="24" fill={`url(#${id}-cap)`} />
        <circle cx="50" cy="50" r="24" fill="none" stroke="rgba(255,255,255,0.12)" />
        <rect x="48.6" y="19" width="2.8" height="18" rx="1.4" fill="#f3eee6" />
      </>
    );

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <div
        ref={ref}
        role={readOnly ? "img" : "slider"}
        tabIndex={readOnly ? undefined : 0}
        aria-label={readOnly ? `${label}: ${valueText ?? display}` : label}
        aria-valuemin={readOnly ? undefined : min}
        aria-valuemax={readOnly ? undefined : max}
        aria-valuenow={readOnly ? undefined : value}
        aria-valuetext={readOnly ? undefined : (valueText ?? `${display} of ${max}`)}
        aria-orientation={readOnly ? undefined : "vertical"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className={cn("relative rounded-full", !readOnly && "cursor-grab touch-none active:cursor-grabbing")}
        style={{ width: Math.max(44, size), height: Math.max(44, size) }}
      >
        <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id={`${id}-cap`} cx="0.4" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#4a4650" />
              <stop offset="0.6" stopColor="#1c1a20" />
              <stop offset="1" stopColor="#0c0b0e" />
            </radialGradient>
            <radialGradient id={`${id}-pedal`} cx="0.35" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.5" stopColor="#d6d9de" />
              <stop offset="1" stopColor="#80858d" />
            </radialGradient>
            <radialGradient id={`${id}-guitar`} cx="0.4" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#fbf6ea" />
              <stop offset="1" stopColor="#c9c0ad" />
            </radialGradient>
          </defs>
          {variant !== "guitar" &&
            ticks.map((i) => {
              const a = ((START + (i / 10) * SWEEP - 90) * Math.PI) / 180;
              const lit = i / 10 <= frac + 0.001;
              return (
                <line
                  key={i}
                  x1={r2(50 + Math.cos(a) * 41)}
                  y1={r2(50 + Math.sin(a) * 41)}
                  x2={r2(50 + Math.cos(a) * (i % 5 === 0 ? 48 : 45))}
                  y2={r2(50 + Math.sin(a) * (i % 5 === 0 ? 48 : 45))}
                  stroke={lit ? "var(--knob-accent, var(--g-accent))" : "#4a4650"}
                  strokeWidth={i % 5 === 0 ? 2.4 : 1.6}
                  strokeLinecap="round"
                />
              );
            })}
          <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "50px 50px", transition: "transform 70ms ease-out" }}>
            {cap}
          </g>
        </svg>
      </div>
      {!hideLabel && (
        <div className="flex flex-col items-center leading-tight">
          <span className="text-[12px] font-semibold tracking-wide text-(--c-text)">{label}</span>
          <span className="t-mono text-[12px] text-(--c-muted)">{valueText ?? display}</span>
        </div>
      )}
    </div>
  );
}
