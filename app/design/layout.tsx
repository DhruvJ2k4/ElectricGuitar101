import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DesignFrame } from "./_theme/frame";

export const metadata: Metadata = {
  title: {
    default: "Concept preview · ElectricGuitar101 (working name)",
    template: "%s · Concept preview",
  },
  description: "Design concept v2: every genre is a world.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#09080B",
  colorScheme: "dark",
};

export default function DesignLayout({ children }: { children: ReactNode }) {
  return <DesignFrame>{children}</DesignFrame>;
}
