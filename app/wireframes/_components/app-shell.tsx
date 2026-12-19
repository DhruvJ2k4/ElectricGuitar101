import Link from "next/link";
import type { ReactNode } from "react";
import { GaugeIcon, MapIcon, SlidersHorizontalIcon, UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type TabId = "journey" | "tuner" | "rig" | "you";

const tabs: { id: TabId; label: string; href: string; Icon: typeof MapIcon }[] = [
  { id: "journey", label: "Journey", href: "/wireframes/journey", Icon: MapIcon },
  { id: "tuner", label: "Tuner", href: "/wireframes/tuner", Icon: GaugeIcon },
  { id: "rig", label: "Rig", href: "/wireframes/rig", Icon: SlidersHorizontalIcon },
  { id: "you", label: "You", href: "/wireframes/you", Icon: UserIcon },
];

/**
 * Tabbed screens: bottom tab bar on phones, left rail from 1024px.
 * The lesson player and onboarding are full screen and don't use this.
 */
export function AppShell({ active, children }: { active?: TabId; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <a
        href="#wf-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-12 focus:left-2 focus:z-20 focus:rounded-md focus:bg-neutral-100 focus:px-4 focus:py-3 focus:text-neutral-950"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-700 bg-neutral-950 pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-0 lg:h-[calc(100dvh-2.75rem)] lg:self-start lg:w-56 lg:shrink-0 lg:border-t-0 lg:border-r lg:pb-0"
      >
        <p className="hidden px-4 pt-6 pb-4 text-sm font-semibold lg:block">ElectricGuitar101</p>
        <ul className="grid grid-cols-4 lg:flex lg:flex-col lg:gap-1 lg:px-2">
          {tabs.map(({ id, label, href, Icon }) => {
            const current = id === active;
            return (
              <li key={id}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-md lg:px-3 lg:text-sm",
                    current
                      ? "font-semibold text-neutral-50 lg:bg-neutral-800"
                      : "text-neutral-400 hover:text-neutral-100",
                  )}
                >
                  <Icon aria-hidden className="size-5" strokeWidth={current ? 2.5 : 1.75} />
                  <span className={cn(current && "underline underline-offset-4 lg:no-underline")}>
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <main id="wf-main" className="w-full flex-1 px-4 pt-4 pb-24 lg:px-10 lg:pt-8 lg:pb-10">
        <div className="mx-auto w-full max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
