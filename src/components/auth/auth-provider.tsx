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
  /** True while the visitor is in a Supabase password-recovery flow. */
  recoveryMode: boolean;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  updatePassword: (password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const notConfiguredResult: AuthActionResult = { code: "not_configured" };

// Safe default so components (and tests) that render outside an AuthProvider
// degrade to "signed out, service unavailable" instead of crashing.
const defaultContext: AuthContextValue = {
  configured: false,
  status: "unauthenticated",
  user: null,
  recoveryMode: false,
  signIn: async () => notConfiguredResult,
  signUp: async () => notConfiguredResult,
  signInWithGoogle: async () => notConfiguredResult,
  resetPassword: async () => notConfiguredResult,
  updatePassword: async () => notConfiguredResult,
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
  const [recoveryMode, setRecoveryMode] = useState(false);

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

      // Subscribe before reading the session so a PASSWORD_RECOVERY event from
      // the redirect URL cannot fire between getSession() and subscription.
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        // Supabase warns against calling React state setters synchronously from
        // this callback (the auth lock can deadlock); defer to a microtask.
        queueMicrotask(() => {
          if (cancelled) return;
          setUser(session?.user ?? null);
          setStatus(session ? "authenticated" : "unauthenticated");
          if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
          else if (event === "SIGNED_OUT" || event === "USER_UPDATED") setRecoveryMode(false);
        });
      });
      subscription = data.subscription;

      supabase.auth
        .getSession()
        .then(({ data: sessionData }) => {
          if (cancelled) return;
          const session = sessionData.session;
          setUser(session?.user ?? null);
          setStatus(session ? "authenticated" : "unauthenticated");
        })
        .catch(() => {
          if (!cancelled) setStatus("unauthenticated");
        });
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

  const resetPassword = useCallback(async (email: string): Promise<AuthActionResult> => {
    const supabase = await getSupabase();
    if (!supabase) return notConfiguredResult;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    return { code: error ? errorCodeOf(error) : null };
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthActionResult> => {
    const supabase = await getSupabase();
    if (!supabase) return notConfiguredResult;
    const { error } = await supabase.auth.updateUser({ password });
    return { code: error ? errorCodeOf(error) : null };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = await getSupabase();
    if (!supabase) return;
    setRecoveryMode(false);
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: supabaseConfigured,
      status,
      user,
      recoveryMode,
      signIn,
      signUp,
      signInWithGoogle,
      resetPassword,
      updatePassword,
      signOut,
    }),
    [
      status,
      user,
      recoveryMode,
      signIn,
      signUp,
      signInWithGoogle,
      resetPassword,
      updatePassword,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
