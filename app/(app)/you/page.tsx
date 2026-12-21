import type { Metadata } from "next";
import { YouScreen } from "../../design/you/you-screen";

export const metadata: Metadata = { title: "You" };

export default function Page() {
  return <YouScreen />;
}
