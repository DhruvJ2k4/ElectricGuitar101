import { AppShell } from "../_components/app-shell";
import { Box, PageTitle, Placeholder, WfLink } from "../_components/wf";

export default function InstallPage() {
  return (
    <AppShell active="you">
      <PageTitle sub="Takes about 30 seconds. On iPhone, reminders only work after this.">
        Add to Home Screen
      </PageTitle>
      <div className="grid max-w-4xl gap-4 md:grid-cols-2">
        <Box aria-labelledby="ios-title">
          <h2 id="ios-title" className="mb-2 font-semibold">
            iPhone (Safari)
          </h2>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
            <li>Tap the Share button at the bottom of Safari.</li>
            <li>Scroll down and tap Add to Home Screen.</li>
            <li>Tap Add.</li>
            <li>Open the app from your Home Screen, then allow notifications.</li>
          </ol>
          <Placeholder label="Short screen recording of the steps" className="mt-3 min-h-28" />
        </Box>
        <Box aria-labelledby="android-title">
          <h2 id="android-title" className="mb-2 font-semibold">
            Android (Chrome)
          </h2>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
            <li>Tap the menu (three dots) at the top right.</li>
            <li>Tap Install app or Add to Home screen.</li>
            <li>Open the app and allow notifications.</li>
          </ol>
          <Placeholder label="Install button when the browser offers it" className="mt-3 min-h-28" />
        </Box>
      </div>
      <div className="mt-4 flex max-w-4xl flex-col gap-2 rounded-lg border border-dashed border-neutral-600 p-4 text-sm">
        <p>Not now? We can send a daily email reminder instead.</p>
        <div className="flex flex-wrap gap-2">
          <WfLink href="/wireframes/settings">Use email reminders</WfLink>
          <WfLink href="/wireframes/journey" variant="ghost">
            Back to Journey
          </WfLink>
        </div>
      </div>
    </AppShell>
  );
}
