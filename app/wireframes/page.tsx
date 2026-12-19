import Link from "next/link";
import { PageTitle } from "./_components/wf";

const flows = [
  { href: "/wireframes/onboarding", name: "1. Onboarding", note: "Steps 1 to 8, ends in the first lesson" },
  { href: "/wireframes/journey", name: "2. Journey (home)", note: "Today's lesson, map, avatar, streak, daily goal" },
  { href: "/wireframes/lesson", name: "3. Lesson player", note: "L1-01: warm-up, review, new skill, apply, check, log" },
  { href: "/wireframes/lesson/quick", name: "3b. 5-minute lesson", note: "The \"Only 5 minutes?\" version of L1-01" },
  { href: "/wireframes/stage", name: "4. Stage (milestone song)", note: "Slow, Steady and Stage tiers" },
  { href: "/wireframes/tuner", name: "5. Tuner", note: "Note, cents needle, string selector" },
  { href: "/wireframes/rig", name: "6. Your rig", note: "Guitar controls and amp knobs" },
  { href: "/wireframes/you", name: "7. You", note: "Avatar, badges, minutes played, skills" },
  { href: "/wireframes/settings", name: "8. Settings and reminders", note: "Daily goal, reminder time, rest day, channels" },
  { href: "/wireframes/install", name: "9. Add to Home Screen", note: "iPhone and Android steps, email backup" },
];

export default function WireframesIndex() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4 lg:py-10">
      <PageTitle sub="Click through each flow to judge structure and order. Greyscale on purpose: no brand, no visuals yet. Numbers shown are sample data for a learner on day 3.">
        Low-fi wireframes
      </PageTitle>
      <nav aria-label="Flows">
        <ul className="divide-y divide-neutral-800 rounded-lg border border-neutral-700">
          {flows.map((f) => (
            <li key={f.href}>
              <Link
                href={f.href}
                className="flex min-h-14 flex-col justify-center px-4 py-3 hover:bg-neutral-900"
              >
                <span className="font-medium text-neutral-50">{f.name}</span>
                <span className="text-sm text-neutral-400">{f.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
