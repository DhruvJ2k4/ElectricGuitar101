"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Sheet on the native <dialog>: focus is trapped, Esc closes, the page behind
 * goes inert. Bottom sheet on phones; on laptops it docks to the right (side)
 * or sits centred (center).
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  side = "right",
  className,
  style,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  side?: "right" | "center";
  className?: string;
  style?: React.CSSProperties;
  labelledBy?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog box itself, outside the panel) closes.
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby={labelledBy}
      data-side={side}
      style={style}
      className={cn("dz-sheet", className)}
    >
      <div className="dz-sheet-panel">
        <div className="flex items-start justify-between gap-3 px-5 pt-4 sm:px-6 sm:pt-5">
          <div className="min-w-0 flex-1">{title}</div>
          <button type="button" onClick={onClose} aria-label="Close" className="btn btn-icon -mt-1 -mr-2 shrink-0 text-(--c-muted) hover:text-(--c-text)">
            <XIcon aria-hidden className="size-5" />
          </button>
        </div>
        <div className="px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">{children}</div>
      </div>
    </dialog>
  );
}
