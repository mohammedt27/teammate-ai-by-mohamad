import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

/**
 * Result of an auth action. `code` is a stable machine code (Supabase error
 * code when available, otherwise a normalized fallback) that the UI maps to a
 * localized message — the provider itself stays language-agnostic.
 */
export interface AuthActionResult {
  code: string | null;
  /** Sign-up succeeded but the address still needs an email confirmation. */
  needsConfirmation?: boolean;
}

interface AuthContextValue {
  /** False until VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are provided. */
  configured: boolean;
  status: AuthStatus;
  user: User | null;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const notConfiguredResult: AuthActionResult = { code: "not_configured" };

// Safe default so components (and tests) that render outside an AuthProvider
// degrade to "signed out, service unavailable" instead of crashing.
const defaultContext: AuthContextValue = {
  configured: false,
  status: "unauthenticated",
  user: null,
  signIn: async () => notConfiguredResult,
  signUp: async () => notConfiguredResult,
  signInWithGoogle: async () => notConfiguredResult,
  signOut: async () => {},
};

const AuthContext = createContext<AuthContextValue>(defaultContext);

/** Normalize Supabase auth errors to a small stable set of codes. */
function errorCodeOf(err: unknown): string {
  if (!err) return "generic";
  const e = err as { code?: string; error_code?: string; message?: string };
  const code = e.code || e.error_code || "";
  if (code) return code;
  const message = (e.message ?? "").toLowerCase();
  if (message.includes("invalid login credentials")) return "invalid_credentials";
  if (message.includes("already registered")) return "user_already_exists";
  if (message.includes("password")) return "weak_password";
  if (message.includes("email")) return "invalid_email";
  return "generic";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;
    let subscription: { unsubscribe: () => void } | null = null;

    void (async () => {
      const supabase = await getSupabase();
      if (cancelled) return;
      if (!supabase) {
        setStatus("unauthenticated");
        return;
      }

      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (cancelled) return;
          const session = data.session;
          setUser(session?.user ?? null);
          setStatus(session ? "authenticated" : "unauthenticated");
        })
        .catch(() => {
          if (!cancelled) setStatus("unauthenticated");
        });

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        setStatus(session ? "authenticated" : "unauthenticated");
      });
      subscription = data.subscription;
      if (cancelled) data.subscription.unsubscribe();
    })();

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    const supabase = await getSupabase();
    if (!supabase) return notConfiguredResult;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { code: error ? errorCodeOf(error) : null };
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    const supabase = await getSupabase();
    if (!supabase) return notConfiguredResult;
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { code: errorCodeOf(error) };
    // `session === null` means email confirmation is required before sign-in.
    return { code: null, needsConfirmation: data.session === null };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    const supabase = await getSupabase();
    if (!supabase) return notConfiguredResult;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    return { code: error ? errorCodeOf(error) : null };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = await getSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ configured: supabaseConfigured, status, user, signIn, signUp, signInWithGoogle, signOut }),
    [status, user, signIn, signUp, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
