import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signInWithOAuth: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
  listener: null as ((event: string, session: unknown) => void) | null,
}));

vi.mock("@/lib/supabase", () => ({
  supabaseConfigured: true,
  getSupabase: async () => ({ auth }),
}));

import { AuthProvider, useAuth } from "./auth-provider";

function setup(session: unknown = null) {
  auth.getSession.mockResolvedValue({ data: { session } });
  auth.onAuthStateChange.mockImplementation((listener) => {
    auth.listener = listener;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  return renderHook(() => useAuth(), { wrapper: AuthProvider });
}

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.listener = null;
  });

  it("loads an existing session and normalizes sign-in errors", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: { message: "Invalid login credentials" },
    });

    const { result } = setup({ user: { id: "u1" } });
    await waitFor(() => expect(result.current.status).toBe("authenticated"));
    expect(result.current.user?.id).toBe("u1");

    const outcome = await result.current.signIn("user@example.com", "secret123");
    expect(outcome.code).toBe("invalid_credentials");
  });

  it("reports email confirmation when sign-up returns no session", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    const { result } = setup();

    const outcome = await result.current.signUp("new@example.com", "secret123");
    expect(outcome).toEqual({ code: null, needsConfirmation: true });
  });

  it("defers auth state updates from onAuthStateChange and tracks password recovery", async () => {
    const { result } = setup();
    await waitFor(() => expect(auth.onAuthStateChange).toHaveBeenCalled());

    act(() => {
      auth.listener?.("PASSWORD_RECOVERY", { user: { id: "u1" } });
    });
    await waitFor(() => {
      expect(result.current.recoveryMode).toBe(true);
      expect(result.current.status).toBe("authenticated");
    });

    act(() => {
      auth.listener?.("USER_UPDATED", { user: { id: "u1" } });
    });
    await waitFor(() => expect(result.current.recoveryMode).toBe(false));
  });

  it("delegates password reset and password update to Supabase", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    auth.updateUser.mockResolvedValue({ error: null });
    const { result } = setup();

    expect(await result.current.resetPassword("user@example.com")).toEqual({ code: null });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("user@example.com", {
      redirectTo: window.location.origin,
    });

    expect(await result.current.updatePassword("new-secret")).toEqual({ code: null });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "new-secret" });
  });

  it("surfaces reset errors with stable machine codes", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: { code: "over_rate_limit" } });
    const { result } = setup();

    expect(await result.current.resetPassword("user@example.com")).toEqual({
      code: "over_rate_limit",
    });
  });
});
