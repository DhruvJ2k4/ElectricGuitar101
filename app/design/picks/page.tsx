import type { Metadata } from "next";
import { PicksDemo } from "./picks-demo";

export const metadata: Metadata = { title: "Pick badges" };

export default function PicksPage() {
  return <PicksDemo />;
}
