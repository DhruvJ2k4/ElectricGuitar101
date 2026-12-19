import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./wireframes.css";

export const metadata: Metadata = {
  title: "Wireframes · ElectricGuitar101 (working name)",
};

export default function WireframesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="wf flex min-h-dvh flex-1 flex-col bg-neutral-950 text-neutral-100">
      <div className="flex min-h-11 items-center justify-between gap-2 border-b border-neutral-800 bg-neutral-950 px-3 text-xs text-neutral-300">
        <span className="font-mono">Wireframe · not final design</span>
        <Link
          href="/wireframes"
          className="inline-flex min-h-11 items-center px-2 underline underline-offset-4 hover:text-neutral-50"
        >
          All flows
        </Link>
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
