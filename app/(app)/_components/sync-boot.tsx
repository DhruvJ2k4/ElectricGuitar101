"use client";

import { useEffect } from "react";
import { startSync } from "@/lib/sync";

/** Starts progress sync once per page load (no-op without Supabase keys). */
export function SyncBoot() {
  useEffect(() => startSync(), []);
  return null;
}
