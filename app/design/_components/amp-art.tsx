import { useId } from "react";
import type { AmpType } from "../_theme/art";
import { cn } from "@/lib/utils";

/**
 * Drawn amps for the onboarding picker and Rig, until the product shots from
 * docs/brand/art-prompts.md (section 4) arrive. Generic designs, no brands.
 */
export function AmpArt({ type, className }: { type: AmpType; className?: string }) {
  const id = useId().replace(/:/g, "");
  const weave = (
    <pattern id={`${id}-weave`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="4" height="4" fill="transparent" />
      <rect width="2" height="4" fill="rgba(255,255,255,0.08)" />
    </pattern>
  );
  const knob = (x: number, y: number, r = 5, fill = "#1a1a1d", pointer = "#f3eee6") => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={r} fill={fill} stroke="rgba(0,0,0,0.6)" />
      <line x1={x} y1={y} x2={x - r * 0.4} y2={y - r * 0.8} stroke={pointer} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );

  return (
    <svg viewBox="0 0 200 170" className={cn("block h-full w-full", className)} aria-hidden>
      <defs>
        {weave}
        <filter id={`${id}-glow`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <linearGradient id={`${id}-top`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="160" rx="78" ry="6" fill="#000" opacity="0.6" filter={`url(#${id}-glow)`} />

      {type === "practice-amp" && (
        <g>
          <rect x="66" y="20" width="68" height="8" rx="4" fill="#111" />
          <rect x="36" y="26" width="128" height="130" rx="10" fill="#17161a" stroke="#2c2a30" />
          <rect x="36" y="26" width="128" height="130" rx="10" fill={`url(#${id}-top)`} />
          <rect x="44" y="34" width="112" height="24" rx="4" fill="#bfc4cb" />
          {[58, 76, 94, 112, 130].map((x) => knob(x, 46, 5))}
          <circle cx="146" cy="46" r="2.4" fill="#ff3b30" />
          <circle cx="146" cy="46" r="4" fill="#ff3b30" opacity="0.5" filter={`url(#${id}-glow)`} />
          <rect x="44" y="64" width="112" height="84" rx="6" fill="#8c9097" />
          <rect x="44" y="64" width="112" height="84" rx="6" fill={`url(#${id}-weave)`} />
          <rect x="44" y="64" width="112" height="84" rx="6" fill="none" stroke="#2c2a30" strokeWidth="2" />
        </g>
      )}

      {type === "modelling-amp" && (
        <g>
          <rect x="30" y="34" width="140" height="122" rx="12" fill="#232328" stroke="#3a3a42" />
          <rect x="30" y="34" width="140" height="122" rx="12" fill={`url(#${id}-top)`} />
          <rect x="38" y="42" width="124" height="30" rx="6" fill="#0d0d10" />
          <rect x="46" y="49" width="46" height="16" rx="3" fill="#06222a" stroke="#0f4a58" />
          <rect x="50" y="53" width="20" height="2.4" rx="1.2" fill="#7ce8ff" opacity="0.9" />
          <rect x="50" y="58" width="32" height="2.4" rx="1.2" fill="#7ce8ff" opacity="0.5" />
          <circle cx="116" cy="57" r="10" fill="none" stroke="var(--g-accent, #ff9b3d)" strokeWidth="2.4" strokeDasharray="3 2" />
          <circle cx="116" cy="57" r="10" fill="none" stroke="var(--g-accent, #ff9b3d)" strokeWidth="3" opacity="0.6" filter={`url(#${id}-glow)`} />
          {knob(116, 57, 6.5, "#2a2a30")}
          {[138, 152].map((x) => knob(x, 57, 4, "#2a2a30"))}
          <rect x="38" y="78" width="124" height="70" rx="6" fill="#0f0f12" />
          {Array.from({ length: 7 }, (_, r) =>
            Array.from({ length: 16 }, (_, c) => <circle key={`${r}-${c}`} cx={45 + c * 7.4} cy={85 + r * 9.2} r="2" fill="#26262c" />),
          )}
        </g>
      )}

      {type === "headphone-rig" && (
        <g>
          {/* headphones */}
          <path d="M52 92 C52 40 148 40 148 92" fill="none" stroke="#2a2a30" strokeWidth="9" strokeLinecap="round" />
          <path d="M52 92 C52 40 148 40 148 92" fill="none" stroke="#4a4a52" strokeWidth="2" strokeLinecap="round" />
          <rect x="38" y="84" width="24" height="38" rx="10" fill="#1c1c21" stroke="#3a3a42" />
          <rect x="138" y="84" width="24" height="38" rx="10" fill="#1c1c21" stroke="#3a3a42" />
          {/* multi-effects unit */}
          <path d="M60 156 L70 112 L130 112 L140 156 Z" fill="#1a1a1f" stroke="#34343c" />
          <rect x="78" y="118" width="44" height="14" rx="2" fill="#06222a" stroke="#0f4a58" />
          <rect x="82" y="123" width="22" height="2.4" rx="1.2" fill="#7ce8ff" />
          {[80, 100, 120].map((x) => (
            <g key={x}>
              <circle cx={x} cy="145" r="5.5" fill="#b9bec6" stroke="#4a4f57" />
              <circle cx={x} cy="137" r="1.6" fill={x === 100 ? "var(--g-accent, #ff9b3d)" : "#3a1512"} />
            </g>
          ))}
          <path d="M140 140 C160 140 162 120 150 112" fill="none" stroke="#2a2a30" strokeWidth="2.4" />
        </g>
      )}

      {type === "tube-combo" && (
        <g>
          <rect x="70" y="16" width="60" height="9" rx="4.5" fill="#3b2a1e" />
          <rect x="24" y="24" width="152" height="132" rx="10" fill="#e9dcc1" stroke="#b9a782" />
          <rect x="24" y="24" width="152" height="132" rx="10" fill={`url(#${id}-top)`} />
          <rect x="32" y="32" width="136" height="24" rx="3" fill="#c9a352" />
          {[50, 72, 94, 116].map((x) => (
            <g key={x}>
              <circle cx={x} cy="44" r="6" fill="#151515" />
              <path d={`M${x} 44 L${x - 2.6} 36 L${x + 2.6} 36 Z`} fill="#151515" />
              <line x1={x} y1="44" x2={x} y2="37" stroke="#f3eee6" strokeWidth="1" />
            </g>
          ))}
          <circle cx="148" cy="44" r="4.2" fill="#ff2a1a" />
          <circle cx="148" cy="44" r="7" fill="#ff3b30" opacity="0.65" filter={`url(#${id}-glow)`} />
          <rect x="32" y="62" width="136" height="86" rx="6" fill="#5a1a1c" />
          <rect x="32" y="62" width="136" height="86" rx="6" fill={`url(#${id}-weave)`} />
          <rect x="32" y="62" width="136" height="86" rx="6" fill="none" stroke="#c9b48a" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
