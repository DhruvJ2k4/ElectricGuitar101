"use client";

import { useEffect, useId, useRef, useState } from "react";
import { NotebookPenIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const key = (lessonId: string) => `eg:note:${lessonId}`;

function readNote(lessonId: string): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key(lessonId)) ?? "";
  } catch {
    return "";
  }
}

/**
 * Optional one-line note for a lesson, collapsed by default and saved only on this
 * device (localStorage). Replaces the practice log: nothing to fill in unless you
 * want to remember something for next time.
 */
export function QuickNote({ lessonId, className, defaultOpen = false }: { lessonId: string; className?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [text, setText] = useState(() => readNote(lessonId));
  const [saved, setSaved] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  const id = useId();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const save = (v: string) => {
    setText(v);
    setSaved(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      try {
        if (v.trim()) window.localStorage.setItem(key(lessonId), v);
        else window.localStorage.removeItem(key(lessonId));
        setSaved(true);
      } catch {
        // Storage can be off (private mode); the note just isn't kept.
      }
    }, 400);
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        aria-label="Quick note"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) window.setTimeout(() => input.current?.focus(), 0);
        }}
        className="inline-flex min-h-11 items-center gap-2 self-start rounded-full px-2 text-[14px] text-(--c-muted) hover:text-(--c-text)"
      >
        <NotebookPenIcon aria-hidden className="size-4 shrink-0" />
        <span aria-hidden className="whitespace-nowrap sm:hidden">Note</span>
        <span aria-hidden className="hidden whitespace-nowrap sm:inline">Quick note</span>
      </button>
      {open && (
        <div id={`${id}-panel`} className="flex flex-col gap-1">
          <label htmlFor={`${id}-input`} className="sr-only">
            Quick note for this lesson, saved on this device
          </label>
          <input
            ref={input}
            id={`${id}-input`}
            type="text"
            name="lesson-note"
            autoComplete="off"
            maxLength={140}
            value={text}
            onChange={(e) => save(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Escape") {
                e.preventDefault();
                setOpen(false);
              }
            }}
            placeholder="One line for next time, e.g. fret 3 buzzes"
            className="min-h-11 w-full rounded-xl border border-(--c-rule-strong) bg-(--c-ink)/70 px-3 text-[16px] placeholder:text-(--c-muted)"
          />
          <p className="min-h-5 px-1 text-[12px] text-(--c-muted)" aria-live="polite">
            {saved ? "Saved on this device" : "Optional. Stays on this device."}
          </p>
        </div>
      )}
    </div>
  );
}
