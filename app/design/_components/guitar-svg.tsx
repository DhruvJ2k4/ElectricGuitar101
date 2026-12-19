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

/** Stylised guitar, side on, in the learner's finish. Frets use 12-TET spacing. */
export function GuitarSvg({ type, className }: { type: GuitarType; className?: string }) {
  const id = useId().replace(/:/g, "");
  const g = GUITARS[type];
  const maple = type === "t-style";
  const frets = type === "superstrat" ? 24 : 22;
  const neckEnd = fx(frets) + 14;
  const stringYNut = [129.5, 133.5, 137.5, 142.5, 146.5, 150.5];
  const stringYBridge = [126, 131.5, 137, 143, 148.5, 154];
  const inlays = [3, 5, 7, 9, 15, 17, 19, 21].filter((n) => n <= frets);

  const pickups = (() => {
    const single = (x: number, rot = 0, cover = "#ece6d6") => (
      <g key={`s${x}`} transform={`rotate(${rot} ${x} 140)`}>
        <rect x={x - 7} y={110} width={14} height={60} rx={7} fill={cover} stroke="rgba(0,0,0,0.35)" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={x} cy={118 + i * 8.8} r={1.8} fill="#9aa0a8" />
        ))}
      </g>
    );
    const hum = (x: number, color = "#111", bobbin2?: string) => (
      <g key={`h${x}`}>
        <rect x={x - 14} y={108} width={28} height={64} rx={4} fill="#0c0c0e" stroke="rgba(255,255,255,0.15)" />
        <rect x={x - 12} y={110} width={11} height={60} rx={3} fill={color} />
        <rect x={x + 1} y={110} width={11} height={60} rx={3} fill={bobbin2 ?? color} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={x - 6.5} cy={118 + i * 8.8} r={1.7} fill="#9aa0a8" />
        ))}
      </g>
    );
    switch (type) {
      case "s-style":
        return [single(568), single(612), single(660, -8)];
      case "t-style":
        return [single(566, 0, "#d9dde2"), single(662, -8, "#2a2622")];
      case "lp-style":
        return [hum(572, "#d8c48a"), hum(654, "#d8c48a")];
      case "superstrat":
        return [hum(566, "#111", g.accent2), single(612, 0, "#111"), hum(664, g.accent2, "#111")];
    }
  })();

  return (
    <svg viewBox="0 0 820 280" className={cn("block w-full", className)} role="img" aria-label={`${g.name} guitar in ${g.finish.toLowerCase()}`}>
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
        <linearGradient id={`${id}-board`} x1="0" x2="1">
          <stop offset="0" stopColor={maple ? "#e6c58a" : "#3b2519"} />
          <stop offset="1" stopColor={maple ? "#d9b06a" : "#2a1910"} />
        </linearGradient>
        <linearGradient id={`${id}-fret`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f2f4f7" />
          <stop offset="1" stopColor="#8b9099" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-10%" y="-10%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* floor shadow */}
      <ellipse cx="460" cy="262" rx="330" ry="10" fill="#000" opacity="0.55" filter={`url(#${id}-shadow)`} />

      {/* headstock */}
      <path d={HEAD[type]} fill={type === "lp-style" ? "#141214" : maple ? "#e2c182" : type === "superstrat" ? g.accent : "#d8b277"} stroke="rgba(0,0,0,0.4)" />
      {(type === "lp-style"
        ? [
            [40, 112],
            [64, 110],
            [88, 116],
            [40, 168],
            [64, 170],
            [88, 164],
          ]
        : [
            [30, 106],
            [46, 104],
            [62, 104],
            [78, 108],
            [94, 112],
            [104, 116],
          ]
      ).map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={5.5} fill="#d6dae0" stroke="#6f747c" />
          <circle cx={x} cy={y} r={2} fill="#6f747c" />
        </g>
      ))}

      {/* body */}
      <path d={BODY[type]} fill={`url(#${id}-finish)`} stroke={type === "superstrat" ? g.accent2 : type === "lp-style" ? "#f1e7cf" : "rgba(0,0,0,0.5)"} strokeWidth={type === "superstrat" || type === "lp-style" ? 3 : 1.5} />
      <path d={BODY[type]} fill={`url(#${id}-shine)`} />

      {/* pickguards and plates */}
      {type === "s-style" && (
        <path d="M512 122 C530 92 590 80 640 88 L700 100 C732 112 742 160 722 192 C692 232 604 236 562 226 C532 218 516 190 510 158 Z" fill="#f4efe4" stroke="rgba(0,0,0,0.25)" />
      )}
      {type === "t-style" && (
        <>
          <path d="M508 118 C520 94 560 88 600 94 L624 140 L600 188 C560 196 520 188 508 162 Z" fill="#141214" stroke="rgba(255,255,255,0.12)" />
          <rect x="640" y="104" width="62" height="72" rx="6" fill="#c9ced6" stroke="#6f747c" />
          <g transform="rotate(-12 726 212)">
            <rect x="690" y="200" width="78" height="22" rx="11" fill="#c9ced6" stroke="#6f747c" />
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
      {(type === "s-style"
        ? [
            [690, 196],
            [716, 214],
            [744, 222],
          ]
        : type === "lp-style"
          ? [
              [700, 192],
              [730, 210],
              [706, 226],
              [738, 236],
            ]
          : type === "t-style"
            ? [
                [706, 214],
                [740, 207],
              ]
            : [[714, 210]]
      ).map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={9} fill={type === "lp-style" ? "#d9a441" : type === "t-style" ? "#c9ced6" : "#f4efe4"} stroke="rgba(0,0,0,0.45)" />
          <circle cx={x} cy={y} r={3} fill="rgba(0,0,0,0.15)" />
        </g>
      ))}
      {type === "lp-style" && (
        <g>
          <circle cx="552" cy="66" r="8" fill="#111" stroke="#f1e7cf" />
          <line x1="552" y1="66" x2="546" y2="52" stroke="#e8e0c8" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {/* neck and fretboard */}
      <path d={`M${NUT} 126 L${neckEnd} 122 L${neckEnd} 158 L${NUT} 154 Z`} fill={`url(#${id}-board)`} stroke="rgba(0,0,0,0.4)" />
      <rect x={NUT - 5} y={125} width={5} height={30} rx={1} fill="#efe6d2" />
      {Array.from({ length: frets }, (_, i) => i + 1).map((n) => (
        <line key={n} x1={fx(n)} x2={fx(n)} y1={126 - (fx(n) - NUT) / 120} y2={154 + (fx(n) - NUT) / 120} stroke={`url(#${id}-fret)`} strokeWidth={1.6} />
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
