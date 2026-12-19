"use client";

import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Radio group as tappable cards. Selected = border + check icon + bold, not colour alone. */
export function OptionGroup({
  legend,
  name,
  options,
  value,
  onChange,
  columns = 2,
}: {
  legend: string;
  name: string;
  options: string[];
  value: string | null;
  onChange: (v: string) => void;
  columns?: 2 | 3;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className={cn("grid gap-2", columns === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {options.map((o) => {
          const checked = value === o;
          return (
            <label
              key={o}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-neutral-50",
                checked ? "border-2 border-neutral-100 bg-neutral-800 font-semibold" : "border-neutral-600",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o}
                checked={checked}
                onChange={() => onChange(o)}
                className="sr-only"
              />
              {checked ? <CheckIcon aria-hidden className="size-4 shrink-0" /> : <span aria-hidden className="size-4 shrink-0" />}
              {o}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
