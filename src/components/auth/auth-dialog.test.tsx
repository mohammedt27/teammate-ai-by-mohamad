import { Suspense } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

import { AuthProvider } from "./auth-provider";
import { AuthDialog } from "./auth-dialog";

function renderDialog(language: "ar" | "en" = "en", open = true) {
  return render(
    <Suspense fallback={null}>
      <AuthProvider>
        <AuthDialog open={open} onOpenChange={vi.fn()} language={language} />
      </AuthProvider>
    </Suspense>,
  );
}

describe("AuthDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.listener = null;
    auth.getSession.mockResolvedValue({ data: { session: null } });
    auth.onAuthStateChange.mockImplementation((listener) => {
      auth.listener = listener;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    auth.updateUser.mockResolvedValue({ error: null });
    auth.signInWithPassword.mockResolvedValue({ error: null });
  });

  it("validates email and sends a password reset link", async () => {
    renderDialog("en");

    fireEvent.click(await screen.findByRole("button", { name: "Forgot password?" }));
    fireEvent.change(await screen.findByLabelText("Email"), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send reset link/ }));
    expect(await screen.findByText("That email address doesn't look valid.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "user@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send reset link/ }));

    await waitFor(() =>
      expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(
        "user@example.com",
        expect.objectContaining({ redirectTo: window.location.origin }),
      ),
    );
    expect(await screen.findByText(/We sent a password reset link/)).toBeInTheDocument();
  });

  it("shows localized validation errors for sign-up", async () => {
    renderDialog("ar");

    const signupTab = await screen.findByRole("tab", { name: "إنشاء حساب" });
    fireEvent.mouseDown(signupTab, { button: 0 });
    fireEvent.change(screen.getByLabelText("البريد الإلكتروني"), {
      target: { value: "student@example.com" },
    });
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "123" } });
    fireEvent.click(
      within(screen.getByRole("tabpanel")).getByRole("button", { name: /إنشاء حساب/ }),
    );

    expect(
      await screen.findByText("كلمة المرور ضعيفة — استخدم ٦ أحرف على الأقل."),
    ).toBeInTheDocument();
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it("offers a new-password form during a Supabase password recovery flow", async () => {
    renderDialog("en");
    await waitFor(() => expect(auth.onAuthStateChange).toHaveBeenCalled());

    act(() => {
      auth.listener?.("PASSWORD_RECOVERY", { user: { id: "u1" } });
    });

    fireEvent.change(await screen.findByLabelText("New password"), {
      target: { value: "new-secret-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save password/ }));

    await waitFor(() =>
      expect(auth.updateUser).toHaveBeenCalledWith({ password: "new-secret-123" }),
    );
    expect(await screen.findByText(/Your password has been updated/)).toBeInTheDocument();
  });
});
