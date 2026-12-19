import { LockIcon } from "lucide-react";
import { AppShell } from "../_components/app-shell";
import { StageTiers } from "../_components/stage-tiers";
import { Eyebrow, PageTitle, WfLink } from "../_components/wf";

export default function StagePage() {
  return (
    <AppShell active="journey">
      <WfLink href="/wireframes/journey" variant="ghost" className="-ml-4 mb-2">
        Back to Journey
      </WfLink>
      <Eyebrow>Stage 1 · L1 gate · Day 7–10</Eyebrow>
      <PageTitle sub="Original riff song. Clear Slow to open the next region; Steady and Stage are badges for later.">
        Monsoon Riff
      </PageTitle>
      <p className="mb-4 flex items-center gap-2 rounded-md border border-dashed border-neutral-600 p-3 text-sm">
        <LockIcon aria-hidden className="size-4" />
        Preview: this stage opens after the L1 lessons. You can look around now.
      </p>
      <StageTiers />
    </AppShell>
  );
}
