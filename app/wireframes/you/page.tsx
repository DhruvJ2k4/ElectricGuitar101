import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { AppShell } from "../_components/app-shell";
import { AvatarPlaceholder } from "../_components/avatar-placeholder";
import { BadgesGrid } from "../_components/badges";
import { Placeholder } from "../_components/wf";

const links = [
  { href: "/wireframes/you/skills", label: "Skills", note: "What your hands can do" },
  { href: "/wireframes/settings", label: "Settings and reminders", note: "Daily goal, reminder time, rest day, audio input" },
  { href: "/wireframes/install", label: "Add to Home Screen", note: "Needed for reminders on iPhone" },
];

export default function YouPage() {
  return (
    <AppShell active="you">
      <div className="flex flex-col gap-6">
        <header className="flex items-center gap-4">
          <AvatarPlaceholder size="lg" />
          <div>
            <h1 className="text-2xl font-semibold">You</h1>
            <p className="text-sm text-neutral-400">Player level 2 · Day 3</p>
            <p className="text-sm text-neutral-400">Longest streak: 2 days · Stages cleared: 0</p>
            <p className="mt-1 text-xs text-neutral-400">Sample data</p>
          </div>
        </header>

        <section aria-labelledby="minutes-title">
          <h2 id="minutes-title" className="mb-2 text-lg font-semibold">
            Minutes played this week
          </h2>
          <Placeholder label="Chart: minutes played per day (Bklit)" className="min-h-40" />
        </section>

        <section aria-labelledby="badges-title">
          <h2 id="badges-title" className="mb-2 text-lg font-semibold">
            Badges
          </h2>
          <BadgesGrid />
        </section>

        <nav aria-label="More">
          <ul className="divide-y divide-neutral-800 rounded-lg border border-neutral-700">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-14 items-center justify-between gap-2 px-4 py-2 hover:bg-neutral-900">
                  <span>
                    <span className="block font-medium">{l.label}</span>
                    <span className="block text-sm text-neutral-400">{l.note}</span>
                  </span>
                  <ChevronRightIcon aria-hidden className="size-5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </AppShell>
  );
}
