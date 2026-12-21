"use client";

/**
 * Supabase in the browser: Google sign-in and progress sync (W7). Off until
 * NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set, so the app
 * still runs on-device only without them.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

export const authEnabled = !!(url && key);

export function supabase(): SupabaseClient | null {
  if (!authEnabled) return null;
  client ??= createClient(url!, key!, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: false } });
  return client;
}

export async function signInWithGoogle(next = "/today") {
  const sb = supabase();
  if (!sb) return;
  await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
}

export async function signOut() {
  await supabase()?.auth.signOut();
}
