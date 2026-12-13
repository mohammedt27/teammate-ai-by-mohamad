import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

export function getSupabase(): SupabaseClient {
  if (typeof window === "undefined") {
    throw new Error("Supabase browser client must be initialized in the browser.");
  }
  return (client ??= createClient(
    import.meta.env.VITE_SUPABASE_URL || "https://nuvqfswccgyohybxkpjp.supabase.co",
    import.meta.env.VITE_SUPABASE_KEY || "sb_publishable_K1cCENganzcA4bcGSXz95Q_-4QQbAyY",
  ));
}
