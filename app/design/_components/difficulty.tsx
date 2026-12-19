import type { WorldId } from "../_theme/worlds";

/** 1–5 difficulty, drawn in each world's own glyph, always with a text value. */
export function DifficultyMeter({ world, value }: { world: WorldId; value: number }) {
  const glyph = (i: number, on: boolean) => {
    const fill = on ? "var(--w-accent)" : "transparent";
    const stroke = on ? "var(--w-accent)" : "color-mix(in oklab, var(--w-ink) 40%, transparent)";
    const x = i * 14;
    switch (world) {
      case "arena": // VU-meter bars, rising
        return <rect key={i} x={x + 2} y={14 - (i + 1) * 2.6} width={8} height={(i + 1) * 2.6 + 2} rx={1} fill={fill} stroke={stroke} strokeWidth={1} />;
      case "iron": // spikes
        return <path key={i} d={`M${x + 1} 16 L${x + 6} 2 L${x + 11} 16 Z`} fill={fill} stroke={stroke} strokeWidth={1} />;
      case "juke-joint": // dots
        return <circle key={i} cx={x + 6} cy={9} r={4.5} fill={fill} stroke={stroke} strokeWidth={1} />;
      case "fuzz-zine": // squares, a bit crooked
        return <rect key={i} x={x + 1.5} y={3.5} width={10} height={10} fill={fill} stroke={stroke} strokeWidth={1.2} transform={`rotate(${(i % 2 ? 6 : -5)} ${x + 6} 9)`} />;
      default: // neon tubes
        return <rect key={i} x={x + 4} y={2} width={4} height={14} rx={2} fill={fill} stroke={stroke} strokeWidth={1} />;
    }
  };
  return (
    <span className="inline-flex items-center gap-2">
      <svg aria-hidden viewBox="0 0 70 18" className="h-[18px] w-[70px]">
        {[0, 1, 2, 3, 4].map((i) => glyph(i, i < value))}
      </svg>
      <span className="t-mono text-[12px] text-(--w-muted)">
        <span className="sr-only">Difficulty </span>
        {value}/5
      </span>
    </span>
  );
}
