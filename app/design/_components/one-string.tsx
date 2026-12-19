"use client";

import { useEffect, useRef, useState } from "react";
import { pluck, stringFreq } from "../_lib/audio";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { fretFraction, noteName, r2 } from "../_lib/music";

/**
 * Today's new skill in one picture: the low E string, frets 0–5 at 12-TET spacing,
 * with the fingers for the Spider climb. Tap a finger dot (or Tab + Enter) to hear it.
 */
export function OneString() {
  const reduced = usePrefersReducedMotion();
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const state = useRef({ amp: 0, t: 0, x0: 40 });
  const raf = useRef(0);
  const [last, setLast] = useState<string | null>(null);

  const W = 560;
  const nut = 40;
  const scale = (W - nut) / fretFraction(6.2);
  const fx = (n: number) => r2(nut + scale * fretFraction(n));
  const bridge = nut + scale;
  const y = 58;

  const draw = () => {
    const s = state.current;
    const a = reduced ? 0 : s.amp;
    let d = `M${nut} ${y} L${s.x0} ${y}`;
    for (let k = 1; k <= 40; k++) {
      const x = s.x0 + ((W - s.x0) * k) / 40;
      const u = (x - s.x0) / (bridge - s.x0);
      d += ` L${x.toFixed(1)} ${(y + a * Math.sin(Math.PI * u) * Math.cos(16 * s.t)).toFixed(2)}`;
    }
    pathRef.current?.setAttribute("d", d);
    glowRef.current?.setAttribute("d", d);
    if (glowRef.current) glowRef.current.style.opacity = String(Math.min(0.9, s.amp / 8));
  };

  useEffect(() => {
    draw();
    return () => cancelAnimationFrame(raf.current);
  });

  const play = (fret: number) => {
    const f = stringFreq(6, fret);
    pluck(f, { gain: 0.6, tone: 0.75 });
    setLast(`${noteName(f)}${fret ? `, fret ${fret}, finger ${fret}` : ", open"}`);
    const s = state.current;
    s.amp = 11;
    s.t = 0;
    s.x0 = fret === 0 ? nut : fx(fret) - 3;
    if (raf.current) return;
    let prev = -1;
    const loop = (now: number) => {
      if (prev < 0) prev = now;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      s.t += dt;
      s.amp *= Math.pow(0.22, dt);
      draw();
      raf.current = s.amp > 0.05 ? requestAnimationFrame(loop) : 0;
    };
    raf.current = requestAnimationFrame(loop);
  };

  return (
    <div>
      <div className="relative">
      <svg viewBox={`0 0 ${W} 112`} className="w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="os-fret" x1="0" x2="1">
            <stop offset="0" stopColor="#6d727a" />
            <stop offset="0.5" stopColor="#eef0f3" />
            <stop offset="1" stopColor="#6d727a" />
          </linearGradient>
        </defs>
        <rect x={nut} y={28} width={W - nut} height={60} rx={4} fill="#1a120d" opacity={0.7} />
        <rect x={nut - 6} y={28} width={6} height={60} rx={1.5} fill="#e9e1cf" />
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <rect key={n} x={fx(n) - 1.5} y={28} width={3} height={60} fill="url(#os-fret)" opacity={0.8} />
        ))}
        <circle cx={(fx(3) + fx(2)) / 2} cy={44} r={4} fill="var(--g-accent)" opacity={0.3} />
        <circle cx={(fx(5) + fx(4)) / 2} cy={44} r={4} fill="var(--g-accent)" opacity={0.3} />
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <text key={n} x={r2((fx(n) + fx(n - 1)) / 2)} y={110} textAnchor="middle" className="t-mono" fontSize={17} fill="var(--c-muted)">
            {n}
          </text>
        ))}
        <path ref={glowRef} fill="none" stroke="var(--g-accent)" strokeWidth={9} style={{ filter: "blur(4px)", opacity: 0 }} />
        <path ref={pathRef} fill="none" stroke="#c4c8cf" strokeWidth={3.4} strokeDasharray="1.4 1" />
        <text x={14} y={y + 5} className="t-mono" fontSize={15} fill="var(--c-text)">
          E
        </text>
      </svg>
      <div className="absolute inset-0" role="group" aria-label="Low E string, Spider climb fingers">
        {[0, 1, 2, 3].map((fret) => {
          const cx = fret === 0 ? nut - 22 : (fx(fret) + fx(fret - 1)) / 2 + 6;
          return (
            <button
              key={fret}
              type="button"
              onClick={() => play(fret)}
              aria-label={fret === 0 ? "Play open low E" : `Play fret ${fret} with finger ${fret}`}
              className="absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
              style={{ left: `${r2((cx / W) * 100)}%`, top: `${r2((y / 112) * 100)}%` }}
            >
              <span
                className={
                  fret === 0
                    ? "flex size-8 items-center justify-center rounded-full border-2 border-(--c-text)/70 bg-(--c-ink) t-mono text-[13px]"
                    : "flex size-9 items-center justify-center rounded-full bg-(--g-accent) t-mono text-[15px] font-bold text-[#140a00]"
                }
              >
                {fret === 0 ? "0" : fret}
              </span>
            </button>
          );
        })}
      </div>
      </div>
      <p className="mt-1 min-h-5 text-[13px] text-(--c-muted)" aria-live="polite">
        {last ? `Played ${last}` : "Tap a finger to hear the note. Numbers are fingers: 1 index, 2 middle, 3 ring."}
      </p>
    </div>
  );
}
