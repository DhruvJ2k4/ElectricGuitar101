"use client";

/**
 * Keeps the on-device progress and the signed-in user's row in step. Local stays
 * the source of truth while playing; a merge on sign-in never loses a lesson.
 */
import { INITIAL, getProgress, onProgressChange, updateProgress, type ProgressState } from "./progress";
import { supabase } from "./supabase";

export function mergeProgress(a: ProgressState, b: Partial<ProgressState>): ProgressState {
  const r = { ...INITIAL, ...b };
  const union = (x: string[], y: string[]) => [...new Set([...x, ...y])];
  return {
    ...a,
    onboarded: a.onboarded || r.onboarded,
    level: a.level ?? r.level,
    guitar: a.guitar ?? r.guitar,
    amp: a.amp ?? r.amp,
    route: a.onboarded ? a.route : r.route,
    songPicks: { ...r.songPicks, ...a.songPicks },
    completed: union(r.completed, a.completed),
    minutes: Math.max(a.minutes, r.minutes),
    xp: Math.max(a.xp, r.xp),
    days: union(r.days, a.days).sort(),
    tasterDone: a.tasterDone || r.tasterDone,
    offerSeen: a.offerSeen || r.offerSeen,
  };
}

let started = false;

export function startSync() {
  const sb = supabase();
  if (!sb || started) return;
  started = true;
  let userId: string | null = null;
  let timer = 0;

  const push = () => {
    if (!userId) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(async () => {
      const { signedIn: _s, ...data } = getProgress();
      void _s;
      await sb.from("progress").upsert({ user_id: userId, data, updated_at: new Date().toISOString() });
    }, 800);
  };

  const pull = async (id: string) => {
    const { data } = await sb.from("progress").select("data").eq("user_id", id).maybeSingle();
    const merged = mergeProgress(getProgress(), (data?.data ?? {}) as Partial<ProgressState>);
    updateProgress({ ...merged, signedIn: true });
    push();
  };

  sb.auth.onAuthStateChange((_event, session) => {
    const id = session?.user.id ?? null;
    if (id === userId) return;
    userId = id;
    if (id) void pull(id);
    else updateProgress({ signedIn: false });
  });
  onProgressChange(push);
}
