import { redirect } from "next/navigation";

/** The You page only had a sample learner on it. It's off until it can show real numbers. */
export default function Page() {
  redirect("/today");
}
