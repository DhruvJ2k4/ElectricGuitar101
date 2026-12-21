"use client";

import { usePathname } from "next/navigation";

/**
 * The same screens serve two places: the frozen concept preview under /design and
 * the real app at the site root. Links inside shared screens go through this.
 */
export function useBase(): "" | "/design" {
  const p = usePathname() ?? "";
  return p === "/design" || p.startsWith("/design/") ? "/design" : "";
}
