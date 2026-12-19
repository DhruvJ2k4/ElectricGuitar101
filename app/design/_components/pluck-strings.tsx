"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pluck, stringFreq } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { fretFraction, noteName } from "../_lib/music";
import { cn } from "@/lib/utils";

const STRING_LABELS = ["e", "B", "G", "D", "A", "E"]; // top (string 1) to bottom (string 6)
const GAUGE = [1.1, 1.4, 1.8, 2.4, 2.9, 3.5];
const VISUAL_W = [31, 27, 23, 19, 16, 13]; // visual angular speed (real pitch would alias)

interface StringState {
  amp: number;
  t: number;
  fret: number;
  label: string;
}

/**
 * The signature motion: six strings over a section of fretboard with true 12-TET
 * fret spacing. Tap a string to pluck it at that fret, drag across to strum.
 * Keyboard: focus a string, ↑/↓ change string, ←/→ choose a fret, Enter or Space plucks.
 */
export function PluckStrings({
  frets: fretsProp = 12,
  height = 260,
  className,
  label = "Playable guitar strings",
  onPluck,
  introStrum = false,
}: {
  frets?: number;
  height?: number;
  className?: string;
  label?: string;
  onPluck?: (stringNumber: number, fret: number) => void;
  /** Silent visual strum once on mount (no sound before a user gesture). */
  introStrum?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [focusString, setFocusString] = useState(5);
  const [selFret, setSelFret] = useState<number[]>(() => [0, 0, 0, 0, 0, 0]);
  const [announce, setAnnounce] = useState("");
  const strings = useRef<StringState[]>(STRING_LABELS.map(() => ({ amp: 0, t: 0, fret: 0, label: "" })));
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const glowRefs = useRef<(SVGPathElement | null)[]>([]);
  const noteRefs = useRef<(SVGTextElement | null)[]>([]);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const raf = useRef(0);
  const reduced = usePrefersReducedMotion();
  const pointer = useRef<{ id: number; lastY: number } | null>(null);
  const frets = width > 0 && width < 640 ? Math.min(fretsProp, 7) : fretsProp;

  // Geometry: nut at left, `frets` frets across the width. The vibrating length runs
  // from the fretted point to a bridge that sits off screen (x of fret 0 + full scale).
  const padL = 44;
  const padR = 8;
  const usable = Math.max(1, width - padL - padR);
  const scale = usable / fretFraction(frets + 0.6);
  const fretX = useCallback((n: number) => padL + scale * fretFraction(n), [scale]);
  const bridgeX = padL + scale;
  const top = 34;
  const gap = (height - top - 44) / 5;
  const stringY = (i: number) => top + i * gap;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const draw = useCallback(() => {
    strings.current.forEach((s, i) => {
      const y = stringY(i);
      const x0 = s.fret === 0 ? padL : fretX(s.fret) - 2;
      const L = bridgeX - x0;
      const segs = 48;
      let d = `M${padL - 6} ${y} L${x0.toFixed(1)} ${y}`;
      const a = reduced ? 0 : s.amp;
      const w = VISUAL_W[i];
      for (let k = 1; k <= segs; k++) {
        const x = x0 + ((width - x0) * k) / segs;
        const u = (x - x0) / L;
        const yy =
          y +
          a * (Math.sin(Math.PI * u) * Math.cos(w * s.t) + 0.32 * Math.sin(2 * Math.PI * u) * Math.cos(2.01 * w * s.t + 0.6));
        d += ` L${x.toFixed(1)} ${yy.toFixed(2)}`;
      }
      pathRefs.current[i]?.setAttribute("d", d);
      const g = glowRefs.current[i];
      if (g) {
        g.setAttribute("d", d);
        g.style.opacity = String(Math.min(0.9, s.amp / 9));
      }
      const n = noteRefs.current[i];
      if (n) {
        n.style.opacity = String(Math.min(1, s.amp / 6));
        n.textContent = s.label;
        n.setAttribute("x", String(x0 + 10));
      }
    });
  }, [bridgeX, fretX, reduced, width]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    draw();
  }, [draw]);

  const run = useCallback(() => {
    if (raf.current) return;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let alive = false;
      strings.current.forEach((s, i) => {
        if (s.amp > 0.05) {
          s.t += dt;
          s.amp *= Math.pow(i > 2 ? 0.25 : 0.18, dt); // low strings ring longer
          alive = true;
        } else s.amp = 0;
      });
      draw();
      raf.current = alive ? requestAnimationFrame(loop) : 0;
    };
    raf.current = requestAnimationFrame(loop);
  }, [draw]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const introDone = useRef(false);
  useEffect(() => {
    if (!introStrum || reduced || introDone.current || width === 0) return;
    introDone.current = true;
    const timers = strings.current.map((_, k) => {
      const i = 5 - k;
      return window.setTimeout(() => {
        const s = strings.current[i];
        s.amp = Math.min(gap * 0.3, 9);
        s.t = 0;
        s.fret = 0;
        s.label = "";
        run();
      }, 500 + k * 55);
    });
    return () => timers.forEach(clearTimeout);
  }, [introStrum, reduced, width, gap, run]);

  const doPluck = useCallback(
    (i: number, fret: number, strength = 1) => {
      const stringNumber = i + 1;
      const f = stringFreq(stringNumber, fret);
      const s = strings.current[i];
      s.amp = Math.min(gap * 0.42, 6 + 8 * strength);
      s.t = 0;
      s.fret = fret;
      s.label = noteName(f);
      pluck(f, { gain: 0.5 * strength + 0.15, tone: 0.6 });
      onPluck?.(stringNumber, fret);
      setAnnounce(`${s.label}, string ${stringNumber}${fret ? `, fret ${fret}` : ", open"}`);
      run();
    },
    [gap, onPluck, run],
  );

  const fretAt = (x: number) => {
    if (x < padL + 4) return 0;
    for (let n = 1; n <= frets; n++) if (x < fretX(n)) return n;
    return frets;
  };
  const local = (e: React.PointerEvent) => {
    const r = wrapRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const nearest = (y: number) => {
    const i = Math.round((y - top) / gap);
    return i >= 0 && i < 6 && Math.abs(y - stringY(i)) < gap * 0.5 ? i : -1;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const { x, y } = local(e);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointer.current = { id: e.pointerId, lastY: y };
    const i = nearest(y);
    if (i >= 0) doPluck(i, fretAt(x));
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const { x, y } = local(e);
    const lo = Math.min(p.lastY, y);
    const hi = Math.max(p.lastY, y);
    for (let i = 0; i < 6; i++) {
      const sy = stringY(i);
      if (sy > lo && sy <= hi) doPluck(i, fretAt(x), 0.75);
    }
    p.lastY = y;
  };
  const endPointer = () => {
    pointer.current = null;
  };

  const onKey = (i: number) => (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(0, Math.min(5, i + (e.key === "ArrowUp" ? -1 : 1)));
      setFocusString(next);
      btnRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setSelFret((prev) => {
        const nf = [...prev];
        nf[i] = Math.max(0, Math.min(frets, nf[i] + (e.key === "ArrowRight" ? 1 : -1)));
        return nf;
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      doPluck(i, selFret[i]);
    }
  };

  const inlays = [3, 5, 7, 9].filter((n) => n <= frets);
  const midY = (stringY(0) + stringY(5)) / 2;

  return (
    <div className={cn("relative select-none", className)}>
      <div
        ref={wrapRef}
        className="relative w-full cursor-pointer"
        style={{ height, touchAction: "pan-x" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        {width > 0 && (
          <svg aria-hidden width={width} height={height} className="absolute inset-0 overflow-visible">
            <defs>
              <linearGradient id="pk-fret" x1="0" x2="1">
                <stop offset="0" stopColor="#6d727a" />
                <stop offset="0.5" stopColor="#e6e9ee" />
                <stop offset="1" stopColor="#6d727a" />
              </linearGradient>
              <linearGradient id="pk-board" x1="0" x2="1">
                <stop offset="0" stopColor="rgba(44,26,16,0.0)" />
                <stop offset="0.04" stopColor="rgba(44,26,16,0.82)" />
                <stop offset="0.7" stopColor="rgba(30,18,11,0.7)" />
                <stop offset="1" stopColor="rgba(20,12,8,0.15)" />
              </linearGradient>
              <linearGradient id="pk-shade" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="rgba(0,0,0,0.45)" />
                <stop offset="0.18" stopColor="rgba(0,0,0,0)" />
                <stop offset="0.82" stopColor="rgba(0,0,0,0)" />
                <stop offset="1" stopColor="rgba(0,0,0,0.5)" />
              </linearGradient>
            </defs>
            {/* fretboard wood, faint, so the living background shows through */}
            <rect x={padL} y={stringY(0) - gap * 0.5} width={width - padL} height={gap * 6} fill="url(#pk-board)" />
            <rect x={padL} y={stringY(0) - gap * 0.5} width={width - padL} height={gap * 6} fill="url(#pk-shade)" />
            <rect x={padL} y={stringY(0) - gap * 0.5 - 3} width={width - padL} height={3} fill="#e9e1cf" opacity={0.55} />
            <rect x={padL} y={stringY(5) + gap * 0.5} width={width - padL} height={3} fill="#e9e1cf" opacity={0.55} />
            {/* nut */}
            <rect x={padL - 6} y={stringY(0) - gap * 0.5} width={6} height={gap * 6} rx={1.5} fill="#e9e1cf" opacity={0.85} />
            {/* frets at 12-TET positions */}
            {Array.from({ length: frets }, (_, k) => k + 1).map((n) => (
              <g key={n}>
                <rect x={fretX(n) - 1.25} y={stringY(0) - gap * 0.5} width={2.5} height={gap * 6} fill="url(#pk-fret)" opacity={0.55} />
                <text
                  x={(fretX(n) + fretX(n - 1)) / 2}
                  y={height - 8}
                  textAnchor="middle"
                  className="t-mono"
                  fontSize={11}
                  fill="var(--c-muted)"
                >
                  {n}
                </text>
              </g>
            ))}
            {inlays.map((n) => (
              <circle key={n} cx={(fretX(n) + fretX(n - 1)) / 2} cy={midY} r={Math.min(7, gap * 0.22)} fill="var(--g-accent)" opacity={0.35} />
            ))}
            {frets >= 12 && (
              <>
                <circle cx={(fretX(12) + fretX(11)) / 2} cy={stringY(1) + gap / 2} r={Math.min(7, gap * 0.22)} fill="var(--g-accent)" opacity={0.35} />
                <circle cx={(fretX(12) + fretX(11)) / 2} cy={stringY(3) + gap / 2} r={Math.min(7, gap * 0.22)} fill="var(--g-accent)" opacity={0.35} />
              </>
            )}
            {/* keyboard-selected fret marker */}
            {selFret.map((f, i) =>
              f > 0 ? (
                <circle
                  key={i}
                  cx={(fretX(f) + fretX(f - 1)) / 2 + 4}
                  cy={stringY(i)}
                  r={9}
                  fill="none"
                  stroke="var(--focus)"
                  strokeWidth={2}
                />
              ) : null,
            )}
            {STRING_LABELS.map((l, i) => (
              <g key={i}>
                <path
                  ref={(el) => {
                    glowRefs.current[i] = el;
                  }}
                  fill="none"
                  stroke="var(--g-accent)"
                  strokeWidth={GAUGE[i] + 6}
                  strokeLinecap="round"
                  style={{ opacity: 0, filter: "blur(4px)" }}
                />
                <path
                  ref={(el) => {
                    pathRefs.current[i] = el;
                  }}
                  fill="none"
                  stroke={i >= 3 ? "#b8bcc4" : "#e4e7ec"}
                  strokeWidth={GAUGE[i]}
                  strokeDasharray={i >= 3 ? "1.2 0.9" : undefined}
                />
                <text
                  x={12}
                  y={stringY(i) + 4}
                  className="t-mono"
                  fontSize={13}
                  fill={focusString === i ? "var(--c-text)" : "var(--c-muted)"}
                >
                  {l}
                </text>
                <text
                  ref={(el) => {
                    noteRefs.current[i] = el;
                  }}
                  y={stringY(i) - 9}
                  className="t-mono"
                  fontSize={12}
                  fontWeight={600}
                  fill="var(--c-text)"
                  style={{ opacity: 0 }}
                />
              </g>
            ))}
          </svg>
        )}
        {/* Keyboard layer: one button per string, roving tab index. */}
        <div role="group" aria-label={`${label}. Arrow up and down to change string, left and right to choose a fret, Enter to pluck.`}>
          {STRING_LABELS.map((l, i) => (
            <button
              key={i}
              ref={(el) => {
                btnRefs.current[i] = el;
              }}
              type="button"
              tabIndex={focusString === i ? 0 : -1}
              onFocus={() => setFocusString(i)}
              onKeyDown={onKey(i)}
              onClick={(e) => {
                // Pointer clicks are handled by the strum layer; this catches assistive tech activation.
                if (e.detail === 0) doPluck(i, selFret[i]);
              }}
              aria-label={`String ${i + 1}, ${l === "e" ? "high E" : l}${selFret[i] ? `, fret ${selFret[i]}` : ", open"}`}
              className="absolute left-0 w-full rounded-none opacity-100 outline-offset-[-2px]"
              style={{ top: stringY(i) - gap / 2, height: gap, background: "transparent", pointerEvents: "none" }}
            />
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
