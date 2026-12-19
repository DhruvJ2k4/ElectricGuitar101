import { WORLDS, type WorldId } from "../_theme/worlds";
import { cn } from "@/lib/utils";

/** A world's name set in its display face, with the world's signature treatment. */
export function WorldTitle({
  world,
  as: Tag = "h2",
  className,
}: {
  world: WorldId;
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
}) {
  const w = WORLDS[world];
  const base = cn("t-world", className);
  const style = w.displayStyle;

  if (world === "bombay-fuzz") {
    return (
      <Tag className={base} style={style}>
        <span className="neon block">{w.name}</span>
        {w.nativeName && (
          <span lang={w.nativeName.lang} className="mt-1 block text-[0.42em] text-(--w-accent-3)">
            {w.nativeName.text}
          </span>
        )}
      </Tag>
    );
  }
  if (world === "fuzz-zine") {
    return (
      <Tag className={base} style={style}>
        <span className="glitch inline-block" data-text={w.name}>
          {w.name}
        </span>
      </Tag>
    );
  }
  if (world === "arena") {
    return (
      <Tag className={base} style={style}>
        <span className="block bg-[linear-gradient(180deg,#fff_0%,var(--w-ink)_55%,var(--w-accent)_130%)] bg-clip-text text-transparent">
          {w.name}
        </span>
      </Tag>
    );
  }
  if (world === "iron") {
    return (
      <Tag className={base} style={style}>
        <span className="block bg-[linear-gradient(180deg,#f4f6f8_0%,#b9c0c8_45%,#5d636b_52%,#d7dce2_100%)] bg-clip-text text-transparent [filter:drop-shadow(0_2px_0_rgba(224,32,46,0.55))]">
          {w.name}
        </span>
      </Tag>
    );
  }
  return (
    <Tag className={cn(base, "text-(--w-accent)")} style={style}>
      {w.name}
    </Tag>
  );
}
