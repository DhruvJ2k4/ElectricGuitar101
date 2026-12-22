"use client";

/**
 * Learner progress for the MVP, kept on this device (localStorage) until Google
 * sign-in and Supabase land (W7). One small store, read with useProgress().
 */
import { useSyncExternalStore } from "react";
import { GUITARS, SAMPLE_GUITAR, type GuitarType } from "@/app/design/_theme/guitars";
import { PLAN, type Route } from "./curriculum";

export type Plan = "free" | "basic" | "premium";

export interface ProgressState {
  v: 1;
  onboarded: boolean;
  level: "new" | "some" | "back" | null;
  guitar: string | null;
  amp: string | null;
  route: Route;
  /** chapter id -> song option id */
  songPicks: Record<string, string>;
  completed: string[];
  minutes: number;
  xp: number;
  /** Local dates (YYYY-MM-DD) with at least one lesson really played. */
  days: string[];
  plan: Plan;
  tasterDone: boolean;
  /** The closable first offer has been shown once. */
  offerSeen: boolean;
  signedIn: boolean;
}

const KEY = "eg101.progress.v1";
export const INITIAL: ProgressState = {
  v: 1,
  onboarded: false,
  level: null,
  guitar: null,
  amp: null,
  route: "western",
  songPicks: {},
  completed: [],
  minutes: 0,
  xp: 0,
  days: [],
  plan: "free",
  tasterDone: false,
  offerSeen: false,
  signedIn: false,
};

let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...INITIAL, ...(JSON.parse(raw) as Partial<ProgressState>) } : INITIAL;
  } catch {
    cache = INITIAL;
  }
  return cache;
}

function write(next: ProgressState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: keep it in memory */
  }
  listeners.forEach((l) => l());
}

export function updateProgress(patch: Partial<ProgressState> | ((p: ProgressState) => Partial<ProgressState>)) {
  const cur = read();
  write({ ...cur, ...(typeof patch === "function" ? patch(cur) : patch) });
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function completeLesson(id: string, minutes: number, xp: number) {
  updateProgress((p) => ({
    completed: p.completed.includes(id) ? p.completed : [...p.completed, id],
    minutes: p.minutes + minutes,
    xp: p.xp + xp,
    days: p.days.includes(today()) ? p.days : [...p.days, today()],
  }));
}

/** Current progress outside React. */
export function getProgress(): ProgressState {
  return read();
}

/** Listen for any progress write (used by sync). */
export function onProgressChange(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function resetProgress() {
  write(INITIAL);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Current progress. Renders INITIAL on the server and the first client pass. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, read, () => INITIAL);
}

/** The next lesson to play, or null once the free chapters are done. */
export function nextLesson(p: ProgressState) {
  return PLAN.find((l) => !p.completed.includes(l.id)) ?? null;
}

/** The guitar picked in setup, or an S-style until there is one. */
export function learnerGuitar(p: ProgressState): GuitarType {
  return p.guitar && p.guitar in GUITARS ? (p.guitar as GuitarType) : SAMPLE_GUITAR;
}

/** Days in a row up to today (or yesterday, so the streak survives until tonight). */
export function streak(p: ProgressState, now: Date = new Date()): number {
  const set = new Set(p.days);
  const d = new Date(now);
  const key = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(key(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

let mountNow: number | null = null;
const noopSubscribe = () => () => {};
/** "Now" read once on the client (null while prerendering), safe for render. */
export function useClientNow(): Date | null {
  const t = useSyncExternalStore(
    noopSubscribe,
    () => (mountNow ??= Date.now()),
    () => null,
  );
  return t === null ? null : new Date(t);
}
