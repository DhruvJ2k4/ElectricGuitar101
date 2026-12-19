"use client";

import { useImperativeHandle, useRef } from "react";
import type { Exercise } from "../_data/lesson";
import { cn } from "@/lib/utils";

export interface TabHandle {
  /** Beat position (float) or null to hide. */
  setPlayhead(pos: number | null): void;
}

const LEFT = 78;
const BEAT_W = 124;
const STR_SP = 30;
const TOP = 62;
const LABELS = ["e", "B", "G", "D", "A", "E"];

/**
 * Tab drawn as SVG from lesson data, sized to read from 1.5 m on a laptop.
 * Drag across the staff to set an A/B loop. The playhead is moved imperatively
 * (no re-render per frame).
 */
export function TabStaff({
  exercise,
  beatsPerRow,
  activeBeat,
  loop,
  onLoopSelect,
  handleRef,
  className,
}: {
  exercise: Exercise;
  beatsPerRow: number;
  activeBeat: number | null;
  loop: { a: number; b: number; on: boolean };
  onLoopSelect?: (a: number, b: number) => void;
  handleRef?: React.Ref<TabHandle>;
  className?: string;
}) {
  const totalBeats = exercise.bars * 4;
  const rows = Math.ceil(totalBeats / beatsPerRow);
  const W = LEFT + beatsPerRow * BEAT_W + 28;
  const H = TOP + STR_SP * 5 + 86;
  const heads = useRef<(SVGGElement | null)[]>([]);
  const dragging = useRef<{ start: number; row: number } | null>(null);

  useImperativeHandle(handleRef, () => ({
    setPlayhead(pos) {
      heads.current.forEach((g, r) => {
        if (!g) return;
        const rs = r * beatsPerRow;
        if (pos === null || pos < rs || pos >= rs + beatsPerRow) {
          g.style.opacity = "0";
          return;
        }
        g.style.opacity = "1";
        g.setAttribute("transform", `translate(${(LEFT + (pos - rs) * BEAT_W).toFixed(1)} 0)`);
      });
    },
  }));

  const beatFromEvent = (e: React.PointerEvent<SVGSVGElement>, row: number) => {
    const svg = e.currentTarget;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const b = Math.floor((x - LEFT) / BEAT_W);
    return Math.max(0, Math.min(beatsPerRow - 1, b)) + row * beatsPerRow;
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {Array.from({ length: rows }, (_, row) => {
        const rs = row * beatsPerRow;
        const notes = exercise.notes.filter((n) => n.beat >= rs && n.beat < rs + beatsPerRow);
        const xOf = (beat: number) => LEFT + (beat - rs) * BEAT_W;
        const y = (s: number) => TOP + (s - 1) * STR_SP;
        const la = Math.max(loop.a, rs);
        const lb = Math.min(loop.b, rs + beatsPerRow);
        const firstRow = row === 0;
        const lastRow = row === rows - 1;
        return (
          <svg
            key={row}
            viewBox={`0 0 ${W} ${H}`}
            className="block w-full touch-pan-y select-none"
            role="img"
            aria-label={`${exercise.name}, ${rows > 1 ? `line ${row + 1} of ${rows}: ` : ""}${notes
              .map((n) => `string ${n.string} ${n.fret === 0 ? "open" : `fret ${n.fret}`}`)
              .join(", ")}`}
            onPointerDown={(e) => {
              if (!onLoopSelect) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const b = beatFromEvent(e, row);
              dragging.current = { start: b, row };
              onLoopSelect(b, b + 1);
            }}
            onPointerMove={(e) => {
              const d = dragging.current;
              if (!d || d.row !== row || !onLoopSelect) return;
              const b = beatFromEvent(e, row);
              onLoopSelect(Math.min(d.start, b), Math.max(d.start, b) + 1);
            }}
            onPointerUp={() => (dragging.current = null)}
            onPointerCancel={() => (dragging.current = null)}
          >
            {/* loop region */}
            {loop.on && lb > la && (
              <g>
                <rect x={xOf(la)} y={TOP - 30} width={(lb - la) * BEAT_W} height={STR_SP * 5 + 52} rx={10} fill="var(--g-accent)" opacity={0.1} />
                {loop.a >= rs && loop.a < rs + beatsPerRow && (
                  <g transform={`translate(${xOf(loop.a)} ${TOP - 30})`}>
                    <rect width={24} height={22} rx={5} fill="var(--g-accent)" />
                    <text x={12} y={16} textAnchor="middle" className="t-mono" fontSize={14} fontWeight={700} fill="#140a00">
                      A
                    </text>
                  </g>
                )}
                {loop.b > rs && loop.b <= rs + beatsPerRow && (
                  <g transform={`translate(${xOf(loop.b) - 24} ${TOP - 30})`}>
                    <rect width={24} height={22} rx={5} fill="var(--g-accent)" />
                    <text x={12} y={16} textAnchor="middle" className="t-mono" fontSize={14} fontWeight={700} fill="#140a00">
                      B
                    </text>
                  </g>
                )}
              </g>
            )}
            {/* TAB clef */}
            {["T", "A", "B"].map((ch, i) => (
              <text key={ch} x={LEFT - 30} y={TOP + 28 + i * 40} textAnchor="middle" fontSize={26} fontWeight={800} fill="var(--c-muted)" style={{ fontVariationSettings: '"wdth" 75' }}>
                {ch}
              </text>
            ))}
            {LABELS.map((l, i) => (
              <text key={l + i} x={10} y={y(i + 1) + 5} className="t-mono" fontSize={14} fill="var(--c-muted)">
                {l}
              </text>
            ))}
            {/* strings */}
            {LABELS.map((_, i) => (
              <line key={i} x1={LEFT - 6} x2={W - 18} y1={y(i + 1)} y2={y(i + 1)} stroke="#6f6a76" strokeWidth={i > 2 ? 1.6 : 1.1} />
            ))}
            {/* bar lines, repeat signs for loops */}
            {Array.from({ length: beatsPerRow / 4 + 1 }, (_, k) => {
              const x = LEFT - 6 + k * 4 * BEAT_W + (k === beatsPerRow / 4 ? 12 : 0);
              const isStart = k === 0 && firstRow;
              const isEnd = k === beatsPerRow / 4 && lastRow;
              return (
                <g key={k}>
                  <line x1={x} x2={x} y1={y(1)} y2={y(6)} stroke="#8a8590" strokeWidth={isStart || isEnd ? 4 : 1.6} />
                  {exercise.loop && (isStart || isEnd) && (
                    <>
                      <line x1={isStart ? x + 8 : x - 8} x2={isStart ? x + 8 : x - 8} y1={y(1)} y2={y(6)} stroke="#8a8590" strokeWidth={1.4} />
                      <circle cx={isStart ? x + 16 : x - 16} cy={y(2) + STR_SP / 2} r={3.2} fill="#8a8590" />
                      <circle cx={isStart ? x + 16 : x - 16} cy={y(4) + STR_SP / 2} r={3.2} fill="#8a8590" />
                    </>
                  )}
                </g>
              );
            })}
            {/* beat counts */}
            {Array.from({ length: beatsPerRow }, (_, k) => {
              const beat = rs + k;
              const on = activeBeat === beat;
              return (
                <text
                  key={k}
                  x={xOf(beat) + BEAT_W / 2}
                  y={y(6) + 40}
                  textAnchor="middle"
                  className="t-mono"
                  fontSize={16}
                  fontWeight={on ? 700 : 400}
                  fill={on ? "var(--c-text)" : "var(--c-muted)"}
                >
                  {(beat % 4) + 1}
                </text>
              );
            })}
            {/* notes */}
            {notes.map((n, k) => {
              const cx = xOf(n.beat) + BEAT_W / 2;
              const cy = y(n.string);
              const on = activeBeat === n.beat;
              return (
                <g key={k}>
                  {/* pick stroke above the staff: downstroke ⊓ / upstroke V */}
                  {n.pick === "down" ? (
                    <path d={`M${cx - 8} ${TOP - 14} V${TOP - 26} H${cx + 8} V${TOP - 14}`} fill="none" stroke={on ? "var(--c-text)" : "var(--c-muted)"} strokeWidth={on ? 3 : 2.2} />
                  ) : (
                    <path d={`M${cx - 7} ${TOP - 26} L${cx} ${TOP - 12} L${cx + 7} ${TOP - 26}`} fill="none" stroke={on ? "var(--c-text)" : "var(--c-muted)"} strokeWidth={2.2} />
                  )}
                  <rect
                    x={cx - 22}
                    y={cy - 19}
                    width={44}
                    height={38}
                    rx={9}
                    fill="var(--tab-bg, #121015)"
                    stroke={on ? "var(--g-accent)" : "transparent"}
                    strokeWidth={2.5}
                  />
                  <text
                    x={cx}
                    y={cy + 11}
                    textAnchor="middle"
                    className="t-mono"
                    fontSize={32}
                    fontWeight={700}
                    fill={on ? "var(--g-accent)" : "var(--c-text)"}
                  >
                    {n.fret}
                  </text>
                  {/* finger below the counts */}
                  <text x={cx} y={y(6) + 66} textAnchor="middle" className="t-mono" fontSize={13} fill="var(--c-muted)">
                    {n.finger === 0 ? "open" : `f${n.finger}`}
                  </text>
                </g>
              );
            })}
            {/* playhead */}
            <g
              ref={(el) => {
                heads.current[row] = el;
              }}
              style={{ opacity: 0 }}
            >
              <line x1={0} x2={0} y1={TOP - 34} y2={y(6) + 20} stroke="var(--g-accent)" strokeWidth={10} opacity={0.25} />
              <line x1={0} x2={0} y1={TOP - 34} y2={y(6) + 20} stroke="var(--g-accent)" strokeWidth={2.5} />
            </g>
          </svg>
        );
      })}
    </div>
  );
}
