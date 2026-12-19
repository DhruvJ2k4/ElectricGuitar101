export * from "./worlds";
export * from "./guitars";

/** Core identity tokens, constant across worlds. Mirrored as CSS variables in design.css. */
export const CORE = {
  ink: "#09080B",
  tolex: "#131116",
  rule: "#2A272F",
  text: "#F3EEE6",
  muted: "#A8A29A",
  steel: "#C9CED6",
  filament: "#FF9B3D",
  arc: "#7CE8FF",
  good: "#5BE38C",
  bad: "#FF6B5E",
} as const;
