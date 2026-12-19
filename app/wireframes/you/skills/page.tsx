import { AppShell } from "../../_components/app-shell";
import { PageTitle, WfLink } from "../../_components/wf";

// Groups from docs/game-design.md section 5. States are sample data for day 3.
const groups = [
  { hand: "Fretting hand", skills: [["One finger per fret, low E", "Practised today"], ["Power chord shape", "Not started"], ["Open chords", "Not started"], ["Bends", "Not started"]] },
  { hand: "Picking hand", skills: [["Open strings on demand", "Checked 18 Dec · review due in 2 days"], ["Alternate picking", "Not started"], ["String crossing", "Not started"], ["Palm muting", "Not started"]] },
  { hand: "Ears and time", skills: [["Tuning", "Checked 17 Dec · due for review"], ["Staying on the click", "Practised today"]] },
  { hand: "Rig", skills: [["Clean tone", "Checked 17 Dec"], ["Crunch", "Not started"], ["Noise control", "Not started"], ["Pickup choice", "Not started"]] },
];

export default function SkillsPage() {
  return (
    <AppShell active="you">
      <WfLink href="/wireframes/you" variant="ghost" className="-ml-4 mb-2">
        Back to You
      </WfLink>
      <PageTitle sub="Read-only. Due for review means faded, not lost. Sample data.">Skills</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2">
        {groups.map((g) => (
          <section key={g.hand} aria-labelledby={`h-${g.hand}`} className="rounded-lg border border-neutral-700 p-4">
            <h2 id={`h-${g.hand}`} className="mb-2 font-semibold">
              {g.hand}
            </h2>
            <ul className="flex flex-col gap-2 text-sm">
              {g.skills.map(([name, state]) => (
                <li key={name} className="flex flex-col">
                  <span className={state === "Not started" ? "text-neutral-400" : "font-medium"}>{name}</span>
                  <span className="text-xs text-neutral-400">{state}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
