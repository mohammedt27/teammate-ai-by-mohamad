import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, MailCheck, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/lazy-dialog";
import type { Language } from "@/components/landing/content";
import { useAuth } from "./auth-provider";
import { authCopy, authErrorMessage } from "./auth-copy";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type AuthTab = "signin" | "signup";
type AuthMode = AuthTab | "forgot" | "update";
type Notice = "confirm" | "forgotSent" | "updated" | null;

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: Language;
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.28 1.5-1.12 2.77-2.39 3.62v3h3.86c2.26-2.09 3.55-5.17 3.55-8.86z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.86-3c-1.08.72-2.45 1.16-4.08 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

/**
 * Real sign-up / log-in / password-recovery dialog backed by Supabase Auth.
 * Mounted lazily by the landing page (Radix dialog primitives come from
 * lazy-dialog), so it stays out of the critical path until a visitor opens it.
 */
export function AuthDialog({ open, onOpenChange, language }: AuthDialogProps) {
  const {
    configured,
    recoveryMode,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    updatePassword,
    signOut,
  } = useAuth();
  const t = authCopy[language];
  const [mode, setMode] = useState<AuthMode>(recoveryMode ? "update" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;

  useEffect(() => {
    if (!open) return;
    setErrorKey(null);
    setNotice(null);
    setMode(recoveryMode ? "update" : "signin");
  }, [open, recoveryMode]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const trimmedEmail = email.trim();
    if (mode === "forgot") {
      if (!EMAIL_RE.test(trimmedEmail)) {
        setErrorKey("validation_failed");
        return;
      }
      setSubmitting(true);
      setErrorKey(null);
      try {
        const result = await resetPassword(trimmedEmail);
        if (result.code) setErrorKey(result.code);
        else setNotice("forgotSent");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === "update") {
      if (password.length < 6) {
        setErrorKey("weak_password");
        return;
      }
      setSubmitting(true);
      setErrorKey(null);
      try {
        const result = await updatePassword(password);
        if (result.code) setErrorKey(result.code);
        else setNotice("updated");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!EMAIL_RE.test(trimmedEmail)) {
      setErrorKey("validation_failed");
      return;
    }
    if (password.length < 6) {
      setErrorKey("weak_password");
      return;
    }
    setSubmitting(true);
    setErrorKey(null);
    try {
      const result =
        mode === "signin"
          ? await signIn(trimmedEmail, password)
          : await signUp(trimmedEmail, password);
      if (result.code) {
        setErrorKey(result.code);
        return;
      }
      if (mode === "signup" && result.needsConfirmation) {
        setNotice("confirm");
        return;
      }
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorKey(null);
    try {
      const result = await signInWithGoogle();
      if (result.code) setErrorKey(result.code);
      // On success the browser navigates to Google and back.
    } finally {
      setSubmitting(false);
    }
  };

  const renderEmailField = (prefix: string) => (
    <div className="auth-field">
      <Label htmlFor={`auth-email-${prefix}`}>{t.email}</Label>
      <Input
        id={`auth-email-${prefix}`}
        type="email"
        inputMode="email"
        autoComplete="email"
        dir="ltr"
        placeholder={t.emailPlaceholder}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
    </div>
  );

  const renderPasswordField = (prefix: string, passwordAutoComplete: string) => (
    <div className="auth-field">
      <Label htmlFor={`auth-password-${prefix}`}>
        {mode === "update" ? t.newPassword : t.password}
      </Label>
      <Input
        id={`auth-password-${prefix}`}
        type="password"
        autoComplete={passwordAutoComplete}
        dir="ltr"
        placeholder={t.newPasswordPlaceholder}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
        minLength={6}
      />
      {prefix !== "signin" && <span className="auth-hint">{t.passwordHint}</span>}
      {mode === "signin" && (
        <button
          type="button"
          className="auth-link auth-forgot"
          onClick={() => switchMode("forgot")}
        >
          {t.forgotPassword}
        </button>
      )}
    </div>
  );

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorKey(null);
    setNotice(null);
    setPassword("");
  };

  const handleBackToSignIn = async () => {
    if (notice === "updated") await signOut();
    switchMode("signin");
  };

  const renderNotice = (kind: Exclude<Notice, null>) => {
    const title =
      kind === "confirm"
        ? t.confirmNoticeTitle
        : kind === "forgotSent"
          ? t.forgotSentTitle
          : t.updatePasswordTitle;
    const text =
      kind === "confirm"
        ? t.confirmNoticeText
        : kind === "forgotSent"
          ? t.forgotSentText
          : t.updateSuccess;
    return (
      <>
        <span className="feature-icon">
          <MailCheck />
        </span>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{text}</DialogDescription>
        <Button variant="hero" onClick={() => void handleBackToSignIn()}>
          {t.backToSignIn}
          <Arrow />
        </Button>
      </>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="auth-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
        {notice ? (
          renderNotice(notice)
        ) : !configured ? (
          <>
            <span className="feature-icon">
              <Rocket />
            </span>
            <DialogTitle>{t.signInTitle}</DialogTitle>
            <DialogDescription>{t.notConfigured}</DialogDescription>
          </>
        ) : mode === "forgot" || mode === "update" ? (
          <>
            <DialogTitle>{mode === "forgot" ? t.forgotTitle : t.updatePasswordTitle}</DialogTitle>
            <DialogDescription>
              {mode === "forgot" ? t.forgotDescription : t.updatePasswordDescription}
            </DialogDescription>
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {mode === "forgot" && renderEmailField("forgot")}
              {mode === "update" && renderPasswordField("update", "new-password")}
              {errorKey && (
                <p className="auth-error" role="alert">
                  {authErrorMessage(errorKey, t)}
                </p>
              )}
              <Button type="submit" variant="hero" disabled={submitting}>
                {mode === "forgot" ? t.forgotSubmit : t.updateSubmit}
                <Arrow />
              </Button>
              <button
                type="button"
                className="auth-link auth-switch"
                onClick={() => switchMode("signin")}
              >
                {t.backToSignIn}
              </button>
            </form>
          </>
        ) : (
          <>
            <DialogTitle>{mode === "signin" ? t.signInTitle : t.signUpTitle}</DialogTitle>
            <DialogDescription>
              {mode === "signin" ? t.signInDescription : t.signUpDescription}
            </DialogDescription>
            <Tabs
              value={mode}
              onValueChange={(value) => switchMode(value as AuthTab)}
              className="auth-tabs"
            >
              <TabsList>
                <TabsTrigger value="signin">{t.signInTitle}</TabsTrigger>
                <TabsTrigger value="signup">{t.signUpTitle}</TabsTrigger>
              </TabsList>
              <TabsContent value="signin">
                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                  {renderEmailField("signin")}
                  {renderPasswordField("signin", "current-password")}
                  {errorKey && (
                    <p className="auth-error" role="alert">
                      {authErrorMessage(errorKey, t)}
                    </p>
                  )}
                  <Button type="submit" variant="hero" disabled={submitting}>
                    {t.submitSignIn}
                    <Arrow />
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="signup">
                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                  {renderEmailField("signup")}
                  {renderPasswordField("signup", "new-password")}
                  {errorKey && (
                    <p className="auth-error" role="alert">
                      {authErrorMessage(errorKey, t)}
                    </p>
                  )}
                  <Button type="submit" variant="hero" disabled={submitting}>
                    {t.submitSignUp}
                    <Arrow />
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            <div className="auth-divider" aria-hidden="true">
              <span>{t.or}</span>
            </div>
            <Button type="button" variant="outline" className="auth-google" onClick={handleGoogle}>
              <GoogleIcon />
              {t.google}
            </Button>
            <p className="auth-switch">
              {mode === "signin" ? t.noAccount : t.haveAccount}{" "}
              <button
                type="button"
                className="auth-link"
                onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
              >
                {mode === "signin" ? t.switchToSignUp : t.switchToSignIn}
              </button>
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default AuthDialog;
