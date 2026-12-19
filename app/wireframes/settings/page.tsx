import type { ReactNode } from "react";
import { AppShell } from "../_components/app-shell";
import { Box, PageTitle, WfButton, WfLink } from "../_components/wf";

const field = "min-h-11 rounded-md border border-neutral-600 bg-neutral-950 px-3 text-base";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function Choice({ name, value, label, defaultChecked, type = "radio" }: { name: string; value: string; label: ReactNode; defaultChecked?: boolean; type?: "radio" | "checkbox" }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-neutral-700 px-3">
      <input type={type} name={name} value={value} defaultChecked={defaultChecked} className="size-5 shrink-0 accent-neutral-200" />
      <span className="text-sm">{label}</span>
    </label>
  );
}

export default function SettingsPage() {
  return (
    <AppShell active="you">
      <WfLink href="/wireframes/you" variant="ghost" className="-ml-4 mb-2">
        Back to You
      </WfLink>
      <PageTitle sub="Wireframe: nothing is saved.">Settings and reminders</PageTitle>
      <form className="flex max-w-2xl flex-col gap-4">
        <Box>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 font-semibold">Daily goal (playing minutes)</legend>
            <div className="grid grid-cols-3 gap-2">
              <Choice name="goal" value="5" label="5 min" />
              <Choice name="goal" value="15" label="15 min" defaultChecked />
              <Choice name="goal" value="25" label="25 min" />
            </div>
          </fieldset>
        </Box>

        <Box className="flex flex-col gap-3">
          <h2 className="font-semibold">Reminders</h2>
          <label className="flex flex-col gap-1 text-sm">
            Reminder time
            <input type="time" defaultValue="19:00" className={field} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Rest day (skipping it doesn&apos;t break your streak)
            <select defaultValue="Sunday" className={field}>
              {DAYS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-sm">
              Quiet hours from
              <input type="time" defaultValue="22:30" className={field} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              to
              <input type="time" defaultValue="08:00" className={field} />
            </label>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm">Channels</legend>
            <Choice type="checkbox" name="push" value="push" label="Push notifications (iPhone: needs Add to Home Screen first)" />
            <Choice type="checkbox" name="email" value="email" label="Email (backup)" defaultChecked />
          </fieldset>
          <WfLink href="/wireframes/install" variant="ghost" className="self-start">
            How to add to Home Screen
          </WfLink>
        </Box>

        <Box className="flex flex-col gap-3">
          <h2 className="font-semibold">Audio and motion</h2>
          <label className="flex flex-col gap-1 text-sm">
            Audio input
            <select defaultValue="mic" className={field}>
              <option value="mic">Phone or laptop mic near the amp</option>
              <option value="usb">USB audio interface</option>
              <option value="none">No mic: self-check mode</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Reduced motion
            <select defaultValue="system" className={field}>
              <option value="system">Follow my device setting</option>
              <option value="on">Always reduce motion</option>
            </select>
          </label>
        </Box>

        <WfButton variant="primary" className="self-start">
          Save (placeholder)
        </WfButton>
      </form>
    </AppShell>
  );
}
