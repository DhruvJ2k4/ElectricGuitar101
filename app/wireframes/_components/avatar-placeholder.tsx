import { Placeholder } from "./wf";

/** Avatar stand-in. The real one wears the learner's guitar and amp from onboarding. */
export function AvatarPlaceholder({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <Placeholder label="Avatar" className={size === "lg" ? "aspect-square w-40" : "aspect-square w-24"}>
      <span>Strat-style · HSS</span>
      <span>Practice amp</span>
    </Placeholder>
  );
}
