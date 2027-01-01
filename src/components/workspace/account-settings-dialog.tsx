import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabase } from "@/lib/supabase";
import { workspaceCopy } from "./workspace-copy";
import type { Language } from "@/components/landing/content";

export function AccountSettingsDialog({
  language,
  open,
  onOpenChange,
}: {
  language: Language;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = workspaceCopy[language].settings;
  const toasts = workspaceCopy[language].toasts;
  const { user, signOut } = useAuth();
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"email" | "password" | "delete" | "google" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const googleLinked = Boolean(
    user?.identities?.some((identity) => identity.provider === "google") ||
    user?.app_metadata?.provider === "google",
  );

  async function updateEmail(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.emailInvalid);
      return;
    }
    setBusy("email");
    const supabase = await getSupabase();
    if (!supabase) {
      setBusy(null);
      setError(t.genericError);
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ email: email.trim() });
    setBusy(null);
    if (updateError) {
      setError(updateError.message || t.genericError);
      return;
    }
    toast.success(t.emailUpdated);
  }

  async function updatePassword(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError(t.passwordWeak);
      return;
    }
    setBusy("password");
    const supabase = await getSupabase();
    if (!supabase) {
      setBusy(null);
      setError(t.genericError);
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(null);
    if (updateError) {
      setError(updateError.message || t.genericError);
      return;
    }
    setPassword("");
    toast.success(t.passwordUpdated);
  }

  async function connectGoogle() {
    setError(null);
    setBusy("google");
    const supabase = await getSupabase();
    if (!supabase) {
      setBusy(null);
      setError(t.genericError);
      return;
    }
    const { error: linkError } = await supabase.auth.linkIdentity({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/workspace` },
    });
    setBusy(null);
    if (linkError) setError(linkError.message || t.genericError);
  }

  async function deleteAccount() {
    setError(null);
    setBusy("delete");
    const supabase = await getSupabase();
    if (!supabase) {
      setBusy(null);
      setError(t.genericError);
      return;
    }
    const { error: rpcError } = await supabase.rpc("delete_own_account");
    setBusy(null);
    if (rpcError) {
      setError(rpcError.message || t.genericError);
      setConfirmDelete(false);
      return;
    }
    await signOut();
    onOpenChange(false);
    toast.success(toasts.accountUpdated);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="ws-dialog ws-dialog--scroll"
          dir={language === "ar" ? "rtl" : "ltr"}
        >
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>{user?.email ?? ""}</DialogDescription>

          <form className="ws-form" onSubmit={(event) => void updateEmail(event)}>
            <div className="ws-field">
              <Label htmlFor="ws-settings-email">{t.newEmail}</Label>
              <Input
                id="ws-settings-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <Button type="submit" variant="quiet" size="sm" disabled={busy !== null}>
              {busy === "email" ? t.updating : t.updateEmail}
            </Button>
          </form>

          <form className="ws-form" onSubmit={(event) => void updatePassword(event)}>
            <div className="ws-field">
              <Label htmlFor="ws-settings-password">{t.newPassword}</Label>
              <Input
                id="ws-settings-password"
                type="password"
                dir="ltr"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                placeholder={t.passwordHint}
                required
              />
            </div>
            <Button type="submit" variant="quiet" size="sm" disabled={busy !== null}>
              {busy === "password" ? t.updating : t.updatePassword}
            </Button>
          </form>

          <div className="ws-field">
            <Label>{t.google}</Label>
            <p className="ws-muted">{googleLinked ? t.googleConnected : t.googleDisconnected}</p>
            {!googleLinked && (
              <Button
                type="button"
                variant="quiet"
                size="sm"
                disabled={busy !== null}
                onClick={() => void connectGoogle()}
              >
                {t.googleConnect}
              </Button>
            )}
          </div>

          {error && (
            <p className="ws-error" role="alert">
              {error}
            </p>
          )}

          <div className="ws-danger-zone">
            <Label>{t.dangerZone}</Label>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              disabled={busy !== null}
            >
              {t.deleteAccount}
            </Button>
          </div>

          <div className="ws-actions">
            <Button type="button" variant="quiet" onClick={() => onOpenChange(false)}>
              {t.close}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent dir={language === "ar" ? "rtl" : "ltr"}>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.deleteText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{workspaceCopy[language].confirm.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                void deleteAccount();
              }}
            >
              {busy === "delete" ? t.deleting : t.deleteConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
