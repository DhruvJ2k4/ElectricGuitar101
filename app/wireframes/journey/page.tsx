import { FlameIcon, SnowflakeIcon } from "lucide-react";
import { AppShell } from "../_components/app-shell";
import { AvatarPlaceholder } from "../_components/avatar-placeholder";
import { GoalRing } from "../_components/goal-ring";
import { JourneyMap } from "../_components/journey-map";
import { today } from "../_components/journey-data";
import { Box, Eyebrow, WfLink } from "../_components/wf";

export default function JourneyPage() {
  return (
    <AppShell active="journey">
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem] lg:gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed border-neutral-600 px-3 py-2 text-sm">
            <span>Get reminders: add to Home Screen (30 sec)</span>
            <WfLink href="/wireframes/install" variant="ghost">
              Show me
            </WfLink>
          </div>

          <Box aria-labelledby="today-title">
            <Eyebrow>Today · Day {today.day}</Eyebrow>
            <h1 id="today-title" className="mt-1 text-xl font-semibold">
              {today.title}
            </h1>
            <p className="text-sm text-neutral-400">{today.minutes} min</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <WfLink href="/wireframes/lesson" variant="primary" className="sm:min-w-40">
                Start
              </WfLink>
              <WfLink href="/wireframes/lesson/quick" variant="ghost">
                Only {today.quickMinutes} minutes?
              </WfLink>
            </div>
          </Box>

          <section aria-labelledby="map-title">
            <h2 id="map-title" className="mb-2 text-lg font-semibold">
              Your journey
            </h2>
            <JourneyMap />
          </section>
        </div>

        <aside aria-label="You today" className="order-first flex gap-4 lg:sticky lg:top-8 lg:order-none lg:flex-col lg:self-start">
          <AvatarPlaceholder />
          <div className="flex flex-1 flex-col justify-center gap-3 lg:flex-none">
            <p className="flex items-center gap-2 text-sm">
              <FlameIcon aria-hidden className="size-5" />
              <span>
                <span className="font-semibold">2-day streak</span>
                <span className="block text-neutral-400">Longest: 2</span>
              </span>
            </p>
            <p className="flex items-center gap-2 text-sm text-neutral-300">
              <SnowflakeIcon aria-hidden className="size-5" /> Freeze ready this week
            </p>
            <GoalRing done={0} goal={15} />
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
