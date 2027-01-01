import { getSupabase, supabaseConfigured } from "@/lib/supabase";

const SESSION_KEY = "teammate.session_id";
const recentErrors = new Map<string, number>();

function sessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return "";
  }
}

/** Insert-only first-party event logging; failures are silently ignored. */
export function trackEvent(
  event: string,
  payload: Record<string, unknown> = {},
  route?: string,
): void {
  if (!supabaseConfigured || typeof window === "undefined") return;
  const trimmed = event.trim().slice(0, 80);
  if (!trimmed) return;
  void getSupabase()
    .then((client) => {
      if (!client) return;
      return client.from("client_events").insert({
        session_id: sessionId(),
        event: trimmed,
        route: (route ?? window.location.pathname).slice(0, 300),
        payload: JSON.parse(JSON.stringify(payload)) as Record<string, unknown>,
      });
    })
    .catch(() => {
      // Telemetry must never break the product.
    });
}

export function trackError(error: unknown, source: "onerror" | "unhandledrejection" | "manual") {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error";
  const key = `${source}:${message.slice(0, 120)}`;
  const now = Date.now();
  const last = recentErrors.get(key) ?? 0;
  if (now - last < 60_000) return;
  recentErrors.set(key, now);
  trackEvent("client_error", {
    source,
    message: message.slice(0, 300),
    stack: error instanceof Error ? (error.stack ?? "").slice(0, 1200) : "",
  });
}

/** Attach global browser error listeners; returns a cleanup function. */
export function installGlobalErrorTracking(): () => void {
  if (typeof window === "undefined") return () => {};
  const onError = (event: ErrorEvent) => {
    trackError(event.error ?? event.message, "onerror");
  };
  const onRejection = (event: PromiseRejectionEvent) => {
    trackError(event.reason, "unhandledrejection");
  };
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
