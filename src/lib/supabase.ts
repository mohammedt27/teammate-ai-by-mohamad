import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase browser client.
 *
 * Both values are public-by-design (the anon key is meant for browsers), but
 * they still live in env vars so nothing project-specific is committed:
 * - local dev:  `.env.local` (git-ignored, see `.env.local.example`)
 * - Vercel:     project settings → Environment Variables (both `VITE_` prefixed)
 *
 * The SDK itself is loaded through a dynamic import so its ~65 kB (gzip)
 * stays out of the landing page's critical path — it arrives asynchronously
 * right after first paint while the header renders its "loading" state.
 *
 * When the env vars are missing the app degrades gracefully:
 * `supabaseConfigured` is false and the auth UI shows a "not configured"
 * notice instead of crashing (useful before credentials exist and in tests).
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

let clientPromise: Promise<SupabaseClient> | null = null;

/** Resolves to the shared browser client, or null when not configured / on the server. */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured || typeof window === "undefined") return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js").then(({ createClient }) =>
      createClient(url as string, anonKey as string, {
        auth: {
          // Persist the session in localStorage (default) and auto-refresh the
          // access token while the tab is open.
          persistSession: true,
          autoRefreshToken: true,
        },
      }),
    );
  }
  return clientPromise;
}
