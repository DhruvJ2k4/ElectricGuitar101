/** Daily goal ring. Fills only with playing minutes. Static SVG in the wireframe. */
export function GoalRing({ done, goal }: { done: number; goal: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, done / goal);
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" stroke="#404040" strokeWidth="6" />
        {pct > 0 ? (
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="#f5f5f5"
          strokeWidth="6"
          strokeDasharray={`${c * pct} ${c}`}
          strokeLinecap="round"
        />
        ) : null}
      </svg>
      <p className="text-sm">
        <span className="block font-semibold">
          {done} of {goal} min
        </span>
        <span className="text-neutral-400">played today</span>
      </p>
    </div>
  );
}
