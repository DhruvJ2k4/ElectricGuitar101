import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Low-fi primitives. Greyscale only, 44px minimum targets, visible focus (see wireframes.css). */

const buttonBase =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium select-none disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyles = {
  primary: cn(buttonBase, "bg-neutral-100 text-neutral-950 hover:bg-neutral-300"),
  secondary: cn(buttonBase, "border border-neutral-500 text-neutral-100 hover:bg-neutral-800"),
  ghost: cn(buttonBase, "text-neutral-200 underline underline-offset-4 hover:bg-neutral-900"),
};

type Variant = keyof typeof buttonStyles;

export function WfButton({
  variant = "secondary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type="button" className={cn(buttonStyles[variant], className)} {...props} />;
}

export function WfLink({
  variant = "secondary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={cn(buttonStyles[variant], className)} {...props} />;
}

export function Box({
  className,
  as: Tag = "section",
  ...props
}: Omit<ComponentProps<"section">, "ref"> & { as?: "section" | "div" | "article" | "aside" }) {
  return (
    <Tag className={cn("rounded-lg border border-neutral-700 bg-neutral-900 p-4", className)} {...props} />
  );
}

/** Dashed box that marks something as "real thing goes here". */
export function Placeholder({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-md border border-dashed border-neutral-600 p-3 text-center text-xs text-neutral-400",
        className,
      )}
    >
      <span className="font-mono">{label}</span>
      {children}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-xs text-neutral-400">{children}</p>;
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="mb-4">
      <h1 className="text-2xl font-semibold text-neutral-50">{children}</h1>
      {sub ? <p className="mt-1 text-sm text-neutral-400">{sub}</p> : null}
    </header>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-neutral-600 px-1.5 py-0.5 font-mono text-xs text-neutral-300">
      {children}
    </kbd>
  );
}
