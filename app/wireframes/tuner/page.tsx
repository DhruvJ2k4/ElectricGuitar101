import { AppShell } from "../_components/app-shell";
import { Tuner } from "../_components/tuner";
import { PageTitle } from "../_components/wf";

export default function TunerPage() {
  return (
    <AppShell active="tuner">
      <PageTitle sub="Listens through the mic or your interface. All on this device.">Tuner</PageTitle>
      <Tuner />
    </AppShell>
  );
}
