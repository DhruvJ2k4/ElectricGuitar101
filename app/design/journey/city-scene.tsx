import { useId, type ReactNode } from "react";
import type { City } from "../_data/journey";

/**
 * Drawn night scene for a journey city, used until its cinematic art
 * (public/art/cities/<slug>.webp) exists. 160×90; slices to fill any box.
 * Each scene takes its sky and horizon light from the chapter song's mood.
 */

const W = 160;
const H = 90;
const INK = "#050407";

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

/** Mix two #rrggbb colours (t = share of b). */
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

function towers(r: () => number, light: string, base = H, maxH = 52, minH = 16) {
  const out: ReactNode[] = [];
  const windows: ReactNode[] = [];
  let x = -2;
  let i = 0;
  while (x < W) {
    const w = 7 + r() * 11;
    const h = minH + r() * (maxH - minH) * (Math.abs(x - W / 2) < 40 ? 1 : 0.7);
    out.push(<rect key={`t${i}`} x={f(x)} y={f(base - h)} width={f(w + 0.6)} height={f(h)} />);
    if (r() > 0.45) {
      for (let k = 0; k < 3; k++) {
        if (r() > 0.55) windows.push(<rect key={`w${i}-${k}`} x={f(x + 2 + r() * (w - 4))} y={f(base - h + 3 + r() * (h - 6))} width="1.2" height="1.4" fill={light} opacity={0.55 + r() * 0.35} />);
      }
    }
    x += w;
    i++;
  }
  return (
    <>
      <g fill={INK}>{out}</g>
      {windows}
    </>
  );
}

function stars(r: () => number, n: number, maxY = 40) {
  return Array.from({ length: n }, (_, i) => <circle key={`s${i}`} cx={f(r() * W)} cy={f(3 + r() * maxY)} r={f(0.3 + r() * 0.45)} fill="#f3eee6" opacity={f(0.25 + r() * 0.5)} />);
}

function rain(r: () => number, light: string) {
  return (
    <g stroke={light} strokeWidth="0.35" opacity="0.28">
      {Array.from({ length: 34 }, (_, i) => {
        const x = r() * (W + 20);
        const y = r() * H;
        return <line key={i} x1={f(x)} y1={f(y)} x2={f(x - 3)} y2={f(y + 9)} />;
      })}
    </g>
  );
}

function water(r: () => number, light: string, top: number) {
  return (
    <g>
      <rect x="0" y={top} width={W} height={H - top} fill={INK} opacity="0.75" />
      {Array.from({ length: 9 }, (_, i) => {
        const y = top + 2 + i * ((H - top) / 9);
        const w = 10 + r() * 30;
        return <rect key={i} x={f(W / 2 - w / 2 + (r() - 0.5) * 30)} y={f(y)} width={f(w)} height="0.7" fill={light} opacity={f(0.18 + (1 - i / 9) * 0.35)} />;
      })}
    </g>
  );
}

function smoke(cx: number, cy: number) {
  return (
    <g fill="#c9ced6" opacity="0.1">
      <ellipse cx={cx} cy={cy} rx="14" ry="6" />
      <ellipse cx={cx + 9} cy={cy - 9} rx="18" ry="7" />
      <ellipse cx={cx + 22} cy={cy - 20} rx="24" ry="8" />
    </g>
  );
}

function rowhouses(r: () => number, light: string, spire: boolean) {
  const out: ReactNode[] = [];
  let x = -4;
  let i = 0;
  while (x < W) {
    const w = 12 + r() * 8;
    const h = 14 + r() * 10;
    const roof = 5 + r() * 4;
    const b = H;
    out.push(<path key={`h${i}`} d={`M${f(x)} ${b}V${f(b - h)}L${f(x + w / 2)} ${f(b - h - roof)}L${f(x + w)} ${f(b - h)}V${b}Z`} />);
    if (r() > 0.4) out.push(<rect key={`c${i}`} x={f(x + w * 0.7)} y={f(b - h - roof - 2)} width="2" height={f(roof)} />);
    x += w - 0.5;
    i++;
  }
  const lamps = Array.from({ length: 5 }, (_, k) => (
    <g key={`l${k}`}>
      <circle cx={f(14 + k * 33)} cy={H - 11} r="5" fill={light} opacity="0.16" />
      <circle cx={f(14 + k * 33)} cy={H - 11} r="0.9" fill={light} />
    </g>
  ));
  return (
    <>
      {spire && <path d="M104 90V40l3-10 3 10v50Z" fill={INK} />}
      <g fill={INK}>{out}</g>
      {lamps}
    </>
  );
}

function scene(city: City, r: () => number): ReactNode {
  const { light } = city;
  switch (city.skyline) {
    case "towers":
      return (
        <>
          {stars(r, 10, 26)}
          {towers(r, light, H, 58, 18)}
        </>
      );
    case "rain-city":
      return (
        <>
          <path d="M0 62L38 34L60 48L82 26L120 52L160 40V90H0Z" fill="#0d1a1a" opacity="0.8" />
          {towers(r, light, H, 30, 10)}
          <path d="M57 90V44h1.6V30l-6-3h14l-6 3v14H62v46Z" fill={INK} />
          {rain(r, light)}
        </>
      );
    case "lake-mountains":
      return (
        <>
          {smoke(70, 52)}
          <path d="M0 66L22 40L36 52L58 22L80 46L96 34L122 58L140 44L160 56V70H0Z" fill={INK} />
          <ellipse cx="56" cy="67" rx="16" ry="3" fill={light} opacity="0.7" />
          {water(r, light, 68)}
        </>
      );
    case "rowhouses":
      return (
        <>
          {stars(r, 6, 24)}
          {rowhouses(r, light, city.slug === "north-london" || city.slug === "london-soho")}
        </>
      );
    case "chimneys": {
      const stacks = [30, 52, 96, 120];
      return (
        <>
          {stacks.map((x, i) => (
            <g key={x}>
              {smoke(x - 6, 30 - i * 2)}
              <rect x={x} y={26 + (i % 2) * 8} width="5" height="64" fill={INK} />
            </g>
          ))}
          <path d="M0 90V68l12-8v8l12-8v8l12-8v8l12-8v8l12-8v8h96v22Z" fill={INK} />
          <path d="M84 90V62h40v28Z" fill={INK} />
          <rect x="0" y="86" width={W} height="4" fill={light} opacity="0.35" />
        </>
      );
    }
    case "mesas":
      return (
        <>
          {stars(r, 18, 34)}
          <path d="M0 70h18l4-14h28l5 14h40l3-8h20l4 8h48v20H0Z" fill={INK} />
          <path d="M66 90L80 70L94 90Z" fill="#1b130c" />
          <path d="M80 72v18" stroke={light} strokeWidth="0.5" strokeDasharray="2 2" opacity="0.6" />
          <path d="M128 90V60m0 10h-4v-7m4 4h4v-9" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      );
    case "hills-palms": {
      const palm = (x: number, h: number) => (
        <g key={x} stroke={INK} fill="none" strokeLinecap="round">
          <path d={`M${x} 90Q${x + 2} ${90 - h / 2} ${x + 1} ${90 - h}`} strokeWidth="1.4" />
          <path d={`M${x + 1} ${90 - h}q-7 0 -10 5M${x + 1} ${90 - h}q7 0 10 5M${x + 1} ${90 - h}q-4 -4 -9 -3M${x + 1} ${90 - h}q4 -4 9 -3`} strokeWidth="1.2" />
        </g>
      );
      return (
        <>
          <path d="M0 64Q30 48 60 60T120 56T160 60V90H0Z" fill="#0b0a12" />
          {towers(r, light, H, 24, 8)}
          {palm(18, 34)}
          {palm(30, 26)}
          {palm(136, 38)}
        </>
      );
    }
    case "coast": {
      const pts = Array.from({ length: 16 }, (_, i) => {
        const t = i / 15;
        return { x: 4 + t * 150, y: 70 - Math.sin(t * Math.PI) * 6 + t * 6 };
      });
      return (
        <>
          {towers(r, light, 66, 34, 10)}
          {water(r, "#36e2d8", 68)}
          {pts.map((p, i) => (
            <circle key={i} cx={f(p.x)} cy={f(p.y)} r="0.9" fill={light} />
          ))}
          {/* Monsoon and storm stops get rain; the others are clear nights. */}
          {(city.slug.startsWith("mumbai") || city.slug === "bay-area") && rain(r, light)}
        </>
      );
    }
    case "domes":
      return (
        <>
          {stars(r, 8, 24)}
          <g fill={INK}>
            <path d="M58 70a22 22 0 0 1 44 0Z" />
            <path d="M80 48v-8" stroke={INK} strokeWidth="1.2" />
            <circle cx="80" cy="39" r="1.4" />
            <rect x="36" y="30" width="5" height="60" />
            <path d="M35 31l3.5-6 3.5 6Z" />
            <rect x="119" y="30" width="5" height="60" />
            <path d="M118 31l3.5-6 3.5 6Z" />
            <path d="M28 90V70h104v20Z" />
          </g>
          {[46, 58, 70, 82, 94, 106].map((x) => (
            <path key={x} d={`M${x} 90v-8a4 4 0 0 1 8 0v8Z`} fill={light} opacity="0.28" />
          ))}
          {[40, 56, 72, 88, 104, 120].map((x) => (
            <circle key={x} cx={x} cy="88" r="0.8" fill={light} />
          ))}
        </>
      );
    case "rooftops": {
      const kites = [
        [30, 22],
        [104, 14],
        [128, 30],
      ];
      return (
        <>
          {kites.map(([x, y]) => (
            <g key={x}>
              <path d={`M${x} ${y - 3}l2.4 3 -2.4 3 -2.4 -3Z`} fill={light} opacity="0.75" />
              <path d={`M${x} ${y + 3}q3 10 -4 20`} stroke="#f3eee6" strokeWidth="0.25" fill="none" opacity="0.4" />
            </g>
          ))}
          {towers(r, light, H, 22, 10)}
          {[20, 62, 118].map((x) => (
            <rect key={x} x={x} y="58" width="7" height="6" rx="1" fill={INK} />
          ))}
          <path d="M0 66Q40 74 80 66T160 66" stroke={light} strokeWidth="0.4" fill="none" opacity="0.6" />
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={6 + i * 13.4} cy={f(68 + Math.sin((i / 11) * Math.PI * 2) * 2)} r="0.8" fill={light} />
          ))}
        </>
      );
    }
  }
}

export function CityScene({ city, className }: { city: City; className?: string }) {
  const id = useId().replace(/:/g, "");
  const r = rng(city.slug);
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={className ?? "absolute inset-0 h-full w-full"}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={city.sky} />
          <stop offset="0.72" stopColor={mix(city.sky, city.light, 0.3)} />
          <stop offset="1" stopColor={mix(city.sky, city.light, 0.45)} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.85" r="0.6">
          <stop offset="0" stopColor={city.light} stopOpacity="0.55" />
          <stop offset="1" stopColor={city.light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      {scene(city, r)}
    </svg>
  );
}
