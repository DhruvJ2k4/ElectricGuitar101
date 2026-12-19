"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { InfoIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** A small (i) that opens a one- or two-line note. Esc or a click elsewhere closes it. */
export function InfoTip({
  label,
  children,
  align = "center",
  className,
}: {
  label: string;
  children: ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <span ref={wrap} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`What is ${label}?`}
        className="inline-flex size-11 items-center justify-center rounded-full text-(--c-muted) transition-colors hover:text-(--c-text) aria-expanded:text-(--c-text)"
      >
        <InfoIcon aria-hidden className="size-[18px]" />
      </button>
      {open && (
        <span
          id={id}
          role="note"
          className={cn(
            "absolute top-full z-40 mt-1 w-[min(280px,calc(100vw-32px))] rounded-2xl border border-(--c-rule-strong) bg-(--c-tolex-2) p-3.5 text-left text-[14px] leading-snug font-normal tracking-normal text-(--c-text) normal-case shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)]",
            align === "center" && "left-1/2 -translate-x-1/2",
            align === "start" && "left-0",
            align === "end" && "right-0",
          )}
        >
          <span className="mb-1 block font-semibold">{label}</span>
          {children}
        </span>
      )}
    </span>
  );
}
