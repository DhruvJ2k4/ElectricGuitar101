import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DesignFrame } from "../design/_theme/frame";
import { SyncBoot } from "./_components/sync-boot";

export const metadata: Metadata = {
  title: { default: "ElectricGuitar101 (working name)", template: "%s · ElectricGuitar101" },
  description: "Learn electric guitar on your own guitar and amp. Realistic daily lessons, mostly playing.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#09080B", colorScheme: "dark" };

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <DesignFrame>
      <SyncBoot />
      {children}
    </DesignFrame>
  );
}
