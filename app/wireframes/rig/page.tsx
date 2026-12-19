import { AppShell } from "../_components/app-shell";
import { Rig } from "../_components/rig";
import { PageTitle } from "../_components/wf";

export default function RigPage() {
  return (
    <AppShell active="rig">
      <PageTitle sub="Tap a control to see what it does and hear it.">Your rig</PageTitle>
      <Rig />
    </AppShell>
  );
}
