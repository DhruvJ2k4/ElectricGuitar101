"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { Exercise } from "../_data/lesson";
import { fretFraction } from "../_lib/music";
import { cn } from "@/lib/utils";

export type NoteVerdict = "clean" | "early" | "late" | "pitch" | "miss";

export interface StageTabHandle {
  /** Beat position inside the part (float), or null when stopped. */
  setPos(pos: number | null): void;
  /** Mark the note on `beat` of the pass now playing. */
  mark(beat: number, v: NoteVerdict): void;
  clearMarks(): void;
}

const STRINGS = ["e", "B", "G", "D", "A", "E"];
/** How many copies of the part are laid end to end, so the scroll never shows a seam. */
const COPIES = [-1, 0, 1, 2];

/**
 * Stage tab (v8): notes scroll right to left past a fixed playhead, like a
 * teleprompter, so the eye stays in one place and the numbers can be big enough to
 * read from 1.5 m. Sized in real pixels from the measured width. A short fretboard
 * strip underneath shows where the note under the playhead is (finger number in
 * the dot) and the next one (ring).
 *
 * Listening marks (non-colour cues on every state): clean = tick under the number,
 * early/late = ring around it plus a word, pitch = ring plus "fret?", miss = the
 * number dims with a dashed underline.
 *
 * Reduced motion: the strip steps one beat at a time instead of gliding.
 */
export function StageTab({
  exercise,
  activeBeat,
  reduced,
  loop,
  handleRef,
  fretStrip = true,
  className,
}: {
  fretStrip?: boolean;
  exercise: Exercise;
  activeBeat: number | null;
  reduced: boolean;
  loop: { a: number; b: number; on: boolean };
  handleRef?: React.Ref<StageTabHandle>;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const strip = useRef<SVGGElement>(null);
  const [w, setW] = useState(0);
  const L = exercise.bars * 4;
  const notes = exercise.notes;
  const nodes = useRef(new Map<string, SVGGElement>());
  const marks = useRef(new Map<string, NoteVerdict>());
  const lastPos = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Geometry from the measured width: about 6 beats on screen on a laptop, 3.5 on a phone.
  const BW = Math.max(92, Math.min(190, w / (w < 560 ? 3.6 : 6.4)));
  const SP = Math.max(24, Math.min(34, w / 30));
  const FS = Math.round(SP * 1.5);
  const PH = Math.round(Math.max(BW * 0.9, w * 0.24));
  const TOP = Math.round(SP * 1.6);
  const H = TOP + SP * 5 + Math.round(SP * 2.7);
  const y = (s: number) => TOP + (s - 1) * SP;

  const paint = (key: string, v: NoteVerdict | undefined) => {
    const g = nodes.current.get(key);
    if (!g) return;
    g.dataset.v = v ?? "";
    const word = g.querySelector<SVGTextElement>(".st-word");
    if (word) word.textContent = v === "early" ? "early" : v === "late" ? "late" : v === "pitch" ? "fret?" : "";
  };

  useImperativeHandle(handleRef, () => ({
    setPos(pos) {
      const g = strip.current;
      if (!g) return;
      if (pos === null) {
        lastPos.current = null;
        return;
      }
      // Wrapped back to the start of the part: the pass just played slides into the
      // copy on the left, so its marks stay readable as they scroll away.
      if (lastPos.current !== null && pos < lastPos.current - 0.5) {
        nodes.current.forEach((_, key) => {
          const [k, i] = key.split(":").map(Number);
          if (k === -1) paint(key, marks.current.get(`0:${i}`));
          if (k === 0 || k === 1) paint(key, undefined);
        });
        const moved = new Map<string, NoteVerdict>();
        marks.current.forEach((v, key) => {
          const [k, i] = key.split(":").map(Number);
          if (k === 0) moved.set(`-1:${i}`, v);
        });
        marks.current = moved;
      }
      lastPos.current = pos;
      const p = reduced ? Math.floor(pos) : pos;
      g.style.transform = `translate3d(${(-p * BW).toFixed(1)}px,0,0)`;
    },
    mark(beat, v) {
      notes.forEach((n, i) => {
        if (n.beat !== beat) return;
        marks.current.set(`0:${i}`, v);
        paint(`0:${i}`, v);
      });
    },
    clearMarks() {
      marks.current.clear();
      nodes.current.forEach((_, key) => paint(key, undefined));
    },
  }));

  // Re-apply marks after a re-layout (resize re-renders the nodes).
  useEffect(() => {
    marks.current.forEach((v, key) => paint(key, v));
  }, [w]);

  const now = activeBeat === null ? null : notes.find((n) => n.beat === activeBeat) ?? null;
  const nextIdx = activeBeat === null ? 0 : notes.findIndex((n) => n.beat > activeBeat);
  const next = activeBeat === null ? notes[0] : notes[nextIdx === -1 ? 0 : nextIdx];

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      <div ref={wrap} className="relative w-full select-none" style={{ height: H }}>
        {w > 0 && (
          <svg width={w} height={H} className="absolute inset-0 overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="st-fade" x1="0" x2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset={Math.max(0, PH - BW * 1.7) / w} stopColor="#fff" stopOpacity="0.3" />
                <stop offset={Math.max(0, PH - BW * 0.85) / w} stopColor="#fff" stopOpacity="1" />
                <stop offset="0.86" stopColor="#fff" stopOpacity="1" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <mask id="st-mask">
                <rect width={w} height={H} fill="url(#st-fade)" />
              </mask>
              <radialGradient id="st-glow">
                <stop offset="0" stopColor="var(--g-accent)" stopOpacity="0.55" />
                <stop offset="1" stopColor="var(--g-accent)" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* strings: thicker toward low E, wound strings slightly warmer */}
            {STRINGS.map((s, i) => (
              <line key={s + i} x1={0} x2={w} y1={y(i + 1)} y2={y(i + 1)} stroke={i > 2 ? "#5d5650" : "#4a4650"} strokeWidth={0.8 + i * 0.32} opacity={0.9} />
            ))}
            {STRINGS.map((s, i) => (
              <text key={"l" + s + i} x={10} y={y(i + 1) + 4} className="t-mono" fontSize={12} fill="var(--c-muted)">
                {s}
              </text>
            ))}

            <g mask="url(#st-mask)">
              <g ref={strip} style={{ transform: "translate3d(0,0,0)", willChange: "transform" }}>
                {COPIES.map((k) => (
                  <g key={k} transform={`translate(${PH + k * L * BW} 0)`}>
                    {/* bar lines */}
                    {Array.from({ length: exercise.bars + 1 }, (_, b) => (
                      <line key={b} x1={b * 4 * BW - BW * 0.5} x2={b * 4 * BW - BW * 0.5} y1={y(1)} y2={y(6)} stroke="#3a3640" strokeWidth={b === 0 ? 3 : 1.5} />
                    ))}
                    {loop.on && (
                      <rect x={loop.a * BW - BW * 0.5} y={y(1) - SP * 0.9} width={(loop.b - loop.a) * BW} height={SP * 6.8} rx={12} fill="var(--g-accent)" opacity={0.08} />
                    )}
                    {notes.map((n, i) => {
                      const cx = n.beat * BW;
                      const cy = y(n.string);
                      const dim = loop.on && (n.beat < loop.a || n.beat >= loop.b);
                      return (
                        <g
                          key={i}
                          ref={(el) => {
                            const key = `${k}:${i}`;
                            if (el) nodes.current.set(key, el);
                            else nodes.current.delete(key);
                          }}
                          className="st-note"
                          opacity={dim ? 0.3 : 1}
                        >
                          {/* pick stroke above the staff */}
                          {n.pick === "down" ? (
                            <path d={`M${cx - 7} ${TOP - SP * 0.55} V${TOP - SP * 0.95} H${cx + 7} V${TOP - SP * 0.55}`} fill="none" stroke="var(--c-muted)" strokeWidth={2} />
                          ) : (
                            <path d={`M${cx - 6} ${TOP - SP * 0.95} L${cx} ${TOP - SP * 0.5} L${cx + 6} ${TOP - SP * 0.95}`} fill="none" stroke="var(--c-muted)" strokeWidth={2} />
                          )}
                          <rect x={cx - FS * 0.55} y={cy - FS * 0.58} width={FS * 1.1} height={FS * 1.16} rx={FS * 0.3} fill="var(--stage-bg, #0c0b0e)" />
                          <rect className="st-ring" x={cx - FS * 0.6} y={cy - FS * 0.63} width={FS * 1.2} height={FS * 1.26} rx={FS * 0.34} fill="none" strokeWidth={2.5} />
                          <text className="st-num t-mono" x={cx} y={cy + FS * 0.36} textAnchor="middle" fontSize={FS} fontWeight={700}>
                            {n.fret}
                          </text>
                          <line className="st-dash" x1={cx - FS * 0.4} x2={cx + FS * 0.4} y1={cy + FS * 0.62} y2={cy + FS * 0.62} strokeWidth={2} strokeDasharray="4 4" />
                          {/* finger, under the staff */}
                          <text className="st-finger t-mono" x={cx} y={y(6) + SP * 1.6} textAnchor="middle" fontSize={Math.max(12, SP * 0.46)}>
                            {n.finger === 0 ? "open" : `f${n.finger}`}
                          </text>
                          <g className="st-tick">
                            <path d={`M${cx - 7} ${y(6) + SP * 1.45} l5 5 l10 -11`} fill="none" stroke="var(--c-good)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                          </g>
                          <text className="st-word t-mono" x={cx} y={y(6) + SP * 1.6} textAnchor="middle" fontSize={Math.max(11, SP * 0.42)} fontWeight={700} />
                        </g>
                      );
                    })}
                  </g>
                ))}
              </g>
            </g>

            {/* the fixed playhead: a lit vertical line with a soft glow where notes cross it */}
            <ellipse cx={PH} cy={(y(1) + y(6)) / 2} rx={SP * 1.6} ry={SP * 3.6} fill="url(#st-glow)" opacity={activeBeat === null ? 0.25 : 0.7} />
            <line x1={PH} x2={PH} y1={y(1) - SP * 0.9} y2={y(6) + SP * 0.6} stroke="var(--g-accent)" strokeWidth={3} strokeLinecap="round" />
            <path d={`M${PH - 8} ${y(1) - SP * 1.05} h16 l-8 9 z`} fill="var(--g-accent)" />
          </svg>
        )}
      </div>

      {fretStrip && <FretStrip exercise={exercise} now={now} next={next} compact={w > 0 && w < 560} />}
    </div>
  );
}

/**
 * Frets 0 to (highest fret in the part + 2), laid out at real 12-TET spacing, so
 * the gaps shrink as you go up the neck like on the guitar.
 */
function FretStrip({ exercise, now, next, compact }: { exercise: Exercise; now: Exercise["notes"][number] | null; next: Exercise["notes"][number] | null; compact: boolean }) {
  const maxFret = Math.max(4, ...exercise.notes.map((n) => n.fret)) + 1;
  const W = compact ? 560 : 1000;
  const NUT = 34;
  const H = 112;
  const scale = fretFraction(maxFret + 0.6);
  const fx = (f: number) => NUT + ((W - NUT - 8) * fretFraction(f)) / scale;
  const mid = (f: number) => (f === 0 ? NUT - 16 : (fx(f - 1) + fx(f)) / 2);
  const sy = (s: number) => 12 + (s - 1) * 14.4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[640px] self-center [@media(max-height:760px)]:hidden" role="img" aria-label={now ? `Now: string ${now.string}, ${now.fret === 0 ? "open" : `fret ${now.fret}`}` : "Fretboard"}>
      <rect x={NUT} y={4} width={W - NUT - 8} height={sy(6) - sy(1) + 16} rx={4} fill="#1a1310" />
      {[3, 5].filter((f) => f <= maxFret).map((f) => (
        <circle key={f} cx={mid(f)} cy={(sy(1) + sy(6)) / 2} r={5} fill="#3a2f28" />
      ))}
      {Array.from({ length: maxFret + 1 }, (_, f) => (
        <line key={f} x1={fx(f)} x2={fx(f)} y1={4} y2={sy(6) + 12} stroke={f === 0 ? "#e9e2d6" : "#8e8a92"} strokeWidth={f === 0 ? 6 : 2.5} />
      ))}
      {[1, 2, 3, 4, 5, 6].map((s) => (
        <line key={s} x1={NUT - 30} x2={W - 8} y1={sy(s)} y2={sy(s)} stroke="#c9c2b8" strokeOpacity={0.55} strokeWidth={0.8 + (s - 1) * 0.35} />
      ))}
      {Array.from({ length: maxFret }, (_, i) => (
        <text key={i} x={mid(i + 1)} y={H - 6} textAnchor="middle" className="t-mono" fontSize={13} fill="var(--c-muted)">
          {i + 1}
        </text>
      ))}
      {next && (!now || next !== now) && (
        <circle cx={mid(next.fret)} cy={sy(next.string)} r={11} fill="none" stroke="var(--c-text)" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="3 3" />
      )}
      {now && (
        <g>
          <circle cx={mid(now.fret)} cy={sy(now.string)} r={13} fill="var(--g-accent)" />
          <text x={mid(now.fret)} y={sy(now.string) + 5} textAnchor="middle" className="t-mono" fontSize={14} fontWeight={800} fill="#140a00">
            {now.finger === 0 ? "o" : now.finger}
          </text>
        </g>
      )}
    </svg>
  );
}
