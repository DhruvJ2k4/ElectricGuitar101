"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  CircleUserRoundIcon,
  GaugeIcon,
  HouseIcon,
  LibraryBigIcon,
  MapIcon,
  Music4Icon,
  SlidersVerticalIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BackdropStrings } from "./backdrop-strings";
import { useBase } from "../_lib/base";

const NAV_ITEMS = [
  { path: "/today", label: "Today", Icon: HouseIcon, phone: true },
  { path: "/journey", label: "Journey", Icon: MapIcon, phone: true },
  { path: "/library", label: "Library", Icon: LibraryBigIcon, phone: true },
  { path: "/lesson", label: "Lesson", Icon: Music4Icon, phone: false },
  { path: "/tuner", label: "Tuner", Icon: GaugeIcon, phone: true },
  { path: "/rig", label: "Rig", Icon: SlidersVerticalIcon, phone: true },
  { path: "/you", label: "You", Icon: CircleUserRoundIcon, phone: true },
] as const;

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1.5", className)}>
      <svg aria-hidden viewBox="0 0 22 16" className="h-3.5 w-5 self-center">
        {[2, 5, 8, 11, 14].map((y, i) => (
          <line key={y} x1="0" x2="22" y1={y} y2={y} stroke="currentColor" strokeWidth={0.6 + i * 0.25} opacity={0.5 + i * 0.1} />
        ))}
        <circle cx="15" cy="8" r="3.4" fill="var(--g-accent)" />
      </svg>
      <span className="t-head text-[15px]">ElectricGuitar</span>
      <span className="t-mono text-[13px] text-(--c-muted)">101</span>
    </span>
  );
}

export function PreviewTag({ className }: { className?: string }) {
  return (
    <Link
      href="/design"
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[12px] text-(--c-muted) hover:text-(--c-text)",
        className,
      )}
    >
      Concept preview
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

/** Real-app screens that run full screen, without the nav. */
const BARE_APP = ["/", "/start", "/taster", "/paywall", "/signin"];

export function DesignShell({ children }: { children: ReactNode }) {
  const base = useBase();
  const pathname = usePathname() ?? "/design";
  // The You page is a sample learner, so only the preview shows it.
  const NAV = NAV_ITEMS.filter((n) => base || n.path !== "/you").map((n) => ({ ...n, href: base + n.path }));
  const home = base || "/today";
  const sub = base ? pathname.slice(base.length) || "/" : pathname;
  const bare = (base ? sub === "/" : BARE_APP.includes(sub)) || sub.startsWith("/lesson") || sub.startsWith("/onboarding") || sub.startsWith("/start");

  return (
    <>
      <a
        href="#dz-main"
        className="sr-only z-50 rounded-full bg-(--c-text) px-4 py-3 text-(--c-ink) focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {!sub.startsWith("/lesson") && !sub.startsWith("/onboarding") && !sub.startsWith("/start") && <BackdropStrings />}

      {!bare && (
        <>
          {/* Laptop rail */}
          <nav
            aria-label="Main"
            className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col border-r border-(--c-rule) bg-[linear-gradient(180deg,#131116,#0b0a0d)] px-3 py-5 lg:flex"
          >
            <Link href={home} className="mb-8 flex min-h-11 items-center px-3">
              <Wordmark />
              <span className="sr-only">{base ? " (working name), all screens" : ", home"}</span>
            </Link>
            <ul className="flex flex-col gap-1">
              {NAV.map(({ href, label, Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors",
                        active ? "bg-white/[0.06] text-(--c-text)" : "text-(--c-muted) hover:text-(--c-text)",
                      )}
                    >
                      {active && (
                        <span aria-hidden className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-(--g-accent)" />
                      )}
                      <Icon aria-hidden className="size-[18px]" strokeWidth={active ? 2.25 : 1.75} />
                      <span className={cn(active && "font-semibold")}>{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {base && <div className="mt-auto flex flex-col gap-1 border-t border-(--c-rule) pt-4">
              <PreviewTag />
              <Link
                href="/wireframes"
                className="inline-flex min-h-11 items-center rounded-full px-3 text-[12px] text-(--c-muted) hover:text-(--c-text)"
              >
                Low-fi wireframes
              </Link>
            </div>}
          </nav>

          {/* Phone top bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.06] bg-[rgba(9,8,11,0.72)] pr-1 pl-4 backdrop-blur-md lg:hidden">
            <Link href={home} className="flex min-h-11 items-center">
              <Wordmark />
              <span className="sr-only">{base ? " (working name), all screens" : ", home"}</span>
            </Link>
            {base ? <PreviewTag /> : <span className="t-mono px-3 text-[12px] text-(--c-muted)">Beta</span>}
          </header>
        </>
      )}

      <div className={cn("flex flex-1 flex-col", !bare && "pb-[76px] lg:pb-0 lg:pl-[232px]")}>
        <main id="dz-main" className="flex flex-1 flex-col">
          {children}
        </main>
      </div>

      {!bare && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[rgba(9,8,11,0.86)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        >
          <ul className={cn("grid", base ? "grid-cols-6" : "grid-cols-5")}>
            {NAV.filter((n) => n.phone).map(({ href, label, Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] tracking-[-0.01em]",
                      active ? "text-(--c-text)" : "text-(--c-muted)",
                    )}
                  >
                    {active && <span aria-hidden className="absolute top-0 h-[3px] w-8 rounded-b-full bg-(--g-accent)" />}
                    <Icon aria-hidden className="size-[21px]" strokeWidth={active ? 2.25 : 1.6} />
                    <span className={cn(active && "font-semibold")}>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
