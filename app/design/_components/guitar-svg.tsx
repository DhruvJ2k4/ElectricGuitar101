import { useId } from "react";
import { GUITARS, type GuitarType } from "../_theme/guitars";
import { fretFraction, r2 } from "../_lib/music";
import { cn } from "@/lib/utils";

const NUT = 112;
const SADDLE = 692;
const SCALE = SADDLE - NUT;
const fx = (n: number) => r2(NUT + SCALE * fretFraction(n));

const BODY: Record<GuitarType, string> = {
  "s-style":
    "M500 124 C490 100 470 70 478 48 C484 32 508 30 530 40 C556 52 580 58 610 50 C650 38 700 22 745 40 C785 58 792 110 790 140 C792 175 785 222 745 240 C700 258 650 242 610 230 C580 222 560 228 540 240 C515 254 488 250 484 232 C480 216 494 190 504 156 Z",
  "t-style":
    "M506 124 C500 104 488 84 488 62 C488 40 506 28 540 26 C600 22 690 22 740 38 C780 52 792 100 792 140 C792 182 780 228 740 242 C690 258 600 258 540 254 C512 252 492 242 490 226 C488 210 500 196 504 184 C508 172 508 164 506 156 Z",
  "lp-style":
    "M514 124 C512 92 530 56 566 46 C600 38 628 56 650 58 C680 60 700 40 736 44 C776 50 794 96 794 140 C794 196 766 244 716 250 C676 256 650 236 620 236 C590 236 570 250 540 250 C508 250 490 232 492 210 C494 192 506 172 514 156 Z",
  superstrat:
    "M500 124 C486 96 456 60 462 34 C466 20 486 18 510 34 C540 52 572 60 606 50 C650 36 704 24 748 44 C786 62 792 112 790 140 C792 176 784 220 744 238 C700 256 646 242 606 232 C574 224 548 232 520 248 C494 262 466 258 470 238 C474 214 494 186 504 156 Z",
};

const HEAD: Record<GuitarType, string> = {
  "s-style": "M112 126 L96 124 C80 120 70 104 54 100 C36 96 18 104 14 118 C10 130 20 140 34 146 C56 154 84 156 112 154 Z",
  "t-style": "M112 126 L84 122 C64 120 34 118 22 124 C12 130 12 148 24 152 C40 156 80 156 112 154 Z",
  "lp-style": "M112 124 L96 120 C70 114 42 108 26 114 C16 120 14 160 26 166 C42 172 70 166 96 160 L112 156 Z",
  superstrat: "M112 126 L90 122 L60 108 L16 116 L30 132 L20 150 L64 156 L112 154 Z",
};

interface PickupSpec {
  x: number;
  kind: "single" | "hum";
  cover: string;
  cover2?: string;
  rot?: number;
}

/** Pickups, neck first. x is in the 820×280 guitar viewBox. */
export const PICKUPS: Record<GuitarType, PickupSpec[]> = {
  "s-style": [
    { x: 568, kind: "single", cover: "#ece6d6" },
    { x: 612, kind: "single", cover: "#ece6d6" },
    { x: 660, kind: "single", cover: "#ece6d6", rot: -8 },
  ],
  "t-style": [
    { x: 566, kind: "single", cover: "#d9dde2" },
    { x: 662, kind: "single", cover: "#2a2622", rot: -8 },
  ],
  "lp-style": [
    { x: 572, kind: "hum", cover: "#d8c48a" },
    { x: 654, kind: "hum", cover: "#d8c48a" },
  ],
  superstrat: [
    { x: 566, kind: "hum", cover: "#111", cover2: "accent2" },
    { x: 612, kind: "single", cover: "#111" },
    { x: 664, kind: "hum", cover: "accent2", cover2: "#111" },
  ],
};

/**
 * Where the pickup selector sits on each body (viewBox units). The guitar is drawn
 * front-on with the neck to the left, so the low E runs along the bottom and the
 * treble side (where S- and T-style controls live) is the top edge. The LP toggle
 * sits on the bass-side upper bout, near the neck.
 */
export const SELECTOR: Record<GuitarType, { kind: "blade" | "toggle"; x: number; y: number; rot: number }> = {
  "s-style": { kind: "blade", x: 672, y: 94, rot: 32 },
  "t-style": { kind: "blade", x: 696, y: 62, rot: 12 },
  "lp-style": { kind: "toggle", x: 556, y: 214, rot: 0 },
  superstrat: { kind: "blade", x: 690, y: 98, rot: 32 },
};

/** Volume and tone knobs (final viewBox coordinates). */
const KNOBS: Record<GuitarType, [number, number][]> = {
  "s-style": [
    [688, 82],
    [712, 68],
    [736, 60],
  ],
  "t-style": [
    [728, 68],
    [757, 74],
  ],
  "lp-style": [
    [712, 68],
    [746, 64],
    [724, 92],
    [758, 88],
  ],
  superstrat: [[716, 70]],
};

/**
 * S, T and superstrat outlines are authored bass-side-up; they're mirrored top to
 * bottom so the longer horn sits on the bass side (bottom), matching the strings.
 */
const FLIP = "matrix(1 0 0 -1 0 280)";
const flips = (type: GuitarType) => type !== "lp-style";

/** Which pickups each selector position turns on (index 0 = neck). */
export function activeFor(type: GuitarType, pos: number): number[] {
  const five = [[0], [0, 1], [1], [1, 2], [2]];
  const three = [[0], [0, 1], [1]];
  return (type === "s-style" || type === "superstrat" ? five : three)[pos] ?? [];
}

export const GUITAR_VIEW = { w: 820, h: 280 } as const;

/** viewBox crops: [x, y, w, h] in guitar units. */
export const CROPS = {
  full: [0, 0, 820, 280],
  body: [448, 6, 360, 268],
  half: [330, 0, 490, 280],
} as const;

/** Stylised guitar, side on, in the learner's finish. Frets use 12-TET spacing. */
export function GuitarSvg({
  type,
  className,
  activePickups,
  selectorPos,
  crop = "full",
  label,
}: {
  type: GuitarType;
  className?: string;
  /** Pickup indices (0 = neck) that light up. */
  activePickups?: number[];
  /** Selector position, 0 = neck. Undefined draws it at rest. */
  selectorPos?: number;
  /** "body" frames just the body (picker cards); "half" frames the body and the upper neck. */
  crop?: keyof typeof CROPS;
  label?: string;
}) {
  const id = useId().replace(/:/g, "");
  const g = GUITARS[type];
  const maple = type === "t-style";
  const frets = type === "superstrat" ? 24 : 22;
  const neckEnd = fx(frets) + 14;
  // Neck tapers from 32 units at the nut to 50 at the body (about 42 mm to 56 mm).
  const neckTop = (x: number) => r2(124 - ((x - NUT) / (neckEnd - NUT)) * 9);
  const neckBot = (x: number) => r2(156 + ((x - NUT) / (neckEnd - NUT)) * 9);
  // Strings fan from the nut to the saddles, lining up with the pickup pole pieces.
  const stringYNut = [127, 132.2, 137.4, 142.6, 147.8, 153];
  const stringYBridge = [118, 126.8, 135.6, 144.4, 153.2, 162];
  const flip = flips(type) ? FLIP : undefined;
  // Tuner posts sit inside the headstock. Six-in-line: along the bass edge, low E
  // nearest the nut. LP: three a side.
  const posts: [number, number][] = {
    "lp-style": [
      [44, 121],
      [66, 122],
      [88, 125],
      [44, 160],
      [66, 160],
      [88, 155],
    ],
    "t-style": [
      [30, 151],
      [44, 152],
      [58, 152],
      [72, 151],
      [86, 150],
      [100, 148],
    ],
    "s-style": [
      [30, 166],
      [45, 169],
      [60, 168],
      [75, 161],
      [89, 152],
      [102, 148],
    ],
    superstrat: [
      [30, 158],
      [45, 161],
      [60, 163],
      [75, 158],
      [89, 151],
      [102, 148],
    ],
  }[type] as [number, number][];
  // Which string (0 = high e, top) goes to each post.
  const postString = type === "lp-style" ? [2, 1, 0, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
  const inlays = [3, 5, 7, 9, 15, 17, 19, 21].filter((n) => n <= frets);

  const layout = PICKUPS[type];
  const pickups = layout.map((p, i) => {
    const lit = activePickups?.includes(i) ?? false;
    const glow = lit ? (
      <g key={`glow${i}`} aria-hidden>
        <rect
          x={p.x - (p.kind === "hum" ? 22 : 15)}
          y={100}
          width={p.kind === "hum" ? 44 : 30}
          height={80}
          rx={14}
          fill={g.accent}
          opacity={0.55}
          filter={`url(#${id}-lit)`}
          transform={p.rot ? `rotate(${p.rot} ${p.x} 140)` : undefined}
        />
      </g>
    ) : null;
    const poles = (cx: number) =>
      [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={cx} cy={118 + k * 8.8} r={1.8} fill={lit ? "#fff6e0" : "#9aa0a8"} />);
    const body =
      p.kind === "single" ? (
        <g key={`s${i}`} transform={p.rot ? `rotate(${p.rot} ${p.x} 140)` : undefined}>
          <rect x={p.x - 7} y={110} width={14} height={60} rx={7} fill={p.cover} stroke={lit ? g.accent : "rgba(0,0,0,0.35)"} strokeWidth={lit ? 2 : 1} />
          {poles(p.x)}
        </g>
      ) : (
        <g key={`h${i}`}>
          <rect x={p.x - 14} y={108} width={28} height={64} rx={4} fill="#0c0c0e" stroke={lit ? g.accent : "rgba(255,255,255,0.15)"} strokeWidth={lit ? 2 : 1} />
          <rect x={p.x - 12} y={110} width={11} height={60} rx={3} fill={p.cover === "accent2" ? g.accent2 : p.cover} />
          <rect x={p.x + 1} y={110} width={11} height={60} rx={3} fill={p.cover2 === "accent2" ? g.accent2 : (p.cover2 ?? p.cover)} />
          {poles(p.x - 6.5)}
        </g>
      );
    return [glow, body];
  });

  const sel = SELECTOR[type];
  const count = type === "s-style" || type === "superstrat" ? 5 : 3;
  const pos = Math.max(0, Math.min(count - 1, selectorPos ?? count - 1));
  const selector =
    sel.kind === "toggle" ? (
      <g>
        <circle cx={sel.x} cy={sel.y} r="8" fill="#111" stroke="#f1e7cf" />
        <line
          x1={sel.x}
          y1={sel.y}
          x2={r2(sel.x + Math.sin(((pos - 1) * 32 * Math.PI) / 180) * 15)}
          y2={r2(sel.y - Math.cos(((pos - 1) * 32 * Math.PI) / 180) * 15)}
          stroke={selectorPos === undefined ? "#e8e0c8" : g.accent}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </g>
    ) : (
      <g transform={`rotate(${sel.rot} ${sel.x} ${sel.y})`}>
        <rect x={sel.x - 17} y={sel.y - 3.5} width={34} height={7} rx={3.5} fill="#0b0b0d" stroke="rgba(255,255,255,0.18)" />
        <rect
          x={r2(sel.x - 15 + (pos / (count - 1)) * 22)}
          y={sel.y - 6}
          width={8}
          height={12}
          rx={2.5}
          fill={selectorPos === undefined ? "#f4efe4" : g.accent}
          stroke="rgba(0,0,0,0.5)"
          style={{ transition: "x 220ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </g>
    );

  return (
    <svg
      viewBox={CROPS[crop].join(" ")}
      className={cn("block w-full", className)}
      role="img"
      aria-label={label ?? `${g.name} guitar in ${g.finish.toLowerCase()}`}
    >
      <defs>
        <radialGradient id={`${id}-finish`} cx="0.62" cy="0.52" r="0.62">
          <stop offset="0" stopColor={g.finishStops[0]} />
          <stop offset="0.42" stopColor={g.finishStops[1]} />
          <stop offset="0.78" stopColor={g.finishStops[2]} />
          <stop offset="1" stopColor={g.finishStops[3]} />
        </radialGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* same light from above, for outlines drawn mirrored */}
        <linearGradient id={`${id}-shine-f`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-board`} x1="0" x2="1">
          <stop offset="0" stopColor={maple ? "#e6c58a" : "#3b2519"} />
          <stop offset="1" stopColor={maple ? "#d9b06a" : "#2a1910"} />
        </linearGradient>
        <filter id={`${id}-lit`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id={`${id}-shadow`} x="-10%" y="-10%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* floor shadow */}
      <ellipse cx="460" cy="262" rx="330" ry="10" fill="#000" opacity="0.55" filter={`url(#${id}-shadow)`} />

      {/* headstock */}
      <path d={HEAD[type]} transform={flip} fill={type === "lp-style" ? "#141214" : maple ? "#e2c182" : type === "superstrat" ? g.accent : "#d8b277"} stroke="rgba(0,0,0,0.4)" />
      {/* strings run on from the nut to their tuner posts */}
      {posts.map(([x, y], i) => (
        <line key={`hs${i}`} x1={NUT - 5} y1={stringYNut[postString[i]]} x2={x} y2={y} stroke="#c9ced6" strokeWidth={0.5 + postString[i] * 0.18} opacity="0.7" />
      ))}
      {posts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={4.2} fill="#d6dae0" stroke="#6f747c" />
          <circle cx={x} cy={y} r={1.6} fill="#6f747c" />
        </g>
      ))}

      {/* body */}
      <path d={BODY[type]} transform={flip} fill={`url(#${id}-finish)`} stroke={type === "superstrat" ? g.accent2 : type === "lp-style" ? "#f1e7cf" : "rgba(0,0,0,0.5)"} strokeWidth={type === "superstrat" || type === "lp-style" ? 3 : 1.5} />
      <path d={BODY[type]} transform={flip} fill={`url(#${id}-${flip ? "shine-f" : "shine"})`} />

      {/* pickguards and plates */}
      {/* S-style pickguard reaches past the knobs on the treble side, like the real thing */}
      {type === "s-style" && (
        <path
          transform={FLIP}
          d="M512 122 C530 92 590 80 640 88 L700 100 C734 112 746 150 742 172 C758 194 758 218 740 228 C712 244 640 240 590 232 C548 226 518 198 510 158 Z"
          fill="#f4efe4"
          stroke="rgba(0,0,0,0.25)"
        />
      )}
      {type === "t-style" && (
        <>
          <path transform={FLIP} d="M508 118 C520 94 560 88 600 94 L624 140 L600 188 C560 196 520 188 508 162 Z" fill="#141214" stroke="rgba(255,255,255,0.12)" />
          <rect x="640" y="104" width="62" height="72" rx="6" fill="#c9ced6" stroke="#6f747c" />
          {/* control plate on the treble side, angled like a T-style's */}
          <g transform="rotate(12 726 68)">
            <rect x="680" y="57" width="94" height="22" rx="11" fill="#c9ced6" stroke="#6f747c" />
          </g>
        </>
      )}

      {pickups}

      {/* bridge */}
      {type === "lp-style" ? (
        <>
          <rect x="686" y="116" width="12" height="48" rx="3" fill="#c9ced6" stroke="#6f747c" />
          <rect x="722" y="114" width="14" height="52" rx="5" fill="#c9ced6" stroke="#6f747c" />
        </>
      ) : type === "t-style" ? (
        <rect x="686" y="118" width="10" height="44" rx="2" fill="#e6e8ec" />
      ) : (
        <rect x="684" y="112" width="34" height="56" rx="4" fill="#d6dae0" stroke="#6f747c" />
      )}

      {/* control knobs */}
      {KNOBS[type].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={9} fill={type === "lp-style" ? "#d9a441" : type === "t-style" ? "#c9ced6" : "#f4efe4"} stroke="rgba(0,0,0,0.45)" />
          <circle cx={x} cy={y} r={3} fill="rgba(0,0,0,0.15)" />
        </g>
      ))}
      {selector}

      {/* neck and fretboard */}
      <path d={`M${NUT} ${neckTop(NUT)} L${neckEnd} ${neckTop(neckEnd)} L${neckEnd} ${neckBot(neckEnd)} L${NUT} ${neckBot(NUT)} Z`} fill={`url(#${id}-board)`} stroke="rgba(0,0,0,0.4)" />
      <rect x={NUT - 5} y={neckTop(NUT) - 1} width={5} height={34} rx={1} fill="#efe6d2" />
      {Array.from({ length: frets }, (_, i) => i + 1).map((n) => (
        <line key={n} x1={fx(n)} x2={fx(n)} y1={neckTop(fx(n)) + 0.5} y2={neckBot(fx(n)) - 0.5} stroke={maple ? "#8e9299" : "#c3c8cf"} strokeWidth={1.6} />
      ))}
      {inlays.map((n) => (
        <circle key={n} cx={r2((fx(n) + fx(n - 1)) / 2)} cy={140} r={2.8} fill={maple ? "#1a1a1a" : type === "superstrat" ? g.accent : "#efe6d2"} />
      ))}
      {[133, 147].map((y) => (
        <circle key={y} cx={r2((fx(12) + fx(11)) / 2)} cy={y} r={2.8} fill={maple ? "#1a1a1a" : type === "superstrat" ? g.accent : "#efe6d2"} />
      ))}

      {/* strings */}
      {stringYNut.map((y, i) => (
        <line key={i} x1={NUT - 4} y1={y} x2={SADDLE} y2={stringYBridge[i]} stroke={i > 2 ? "#b7bcc4" : "#e6e9ee"} strokeWidth={0.6 + i * 0.22} />
      ))}
    </svg>
  );
}
