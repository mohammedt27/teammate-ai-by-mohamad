import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Language } from "@/components/landing/content";
import { useReportTarget } from "@/lib/product/hooks";
import { workspaceCopy } from "./workspace-copy";

export interface ReportTarget {
  type: "project" | "user";
  id: string;
  label: string;
}

export function ReportDialog({
  language,
  target,
  open,
  onOpenChange,
}: {
  language: Language;
  target: ReportTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const copy = workspaceCopy[language];
  const t = copy.reports;
  const errors = copy.errors;
  const report = useReportTarget();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [validation, setValidation] = useState<string | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!target) return;
    if (reason.trim().length < 2) {
      setValidation(t.validation);
      return;
    }
    setValidation(null);
    report.mutate(
      {
        target_type: target.type,
        target_id: target.id,
        reason,
        details,
      },
      {
        onSuccess: (result) => {
          if (result.ok) {
            toast.success(copy.toasts.reportSent);
            setReason("");
            setDetails("");
            onOpenChange(false);
          }
        },
      },
    );
  }

  const errorCode = report.data && !report.data.ok ? report.data.code : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          report.reset();
          setValidation(null);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="ws-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
        <DialogTitle>{t.title}</DialogTitle>
        <DialogDescription>
          {target?.type === "project" ? t.targetProject : t.targetUser}: {target?.label}
        </DialogDescription>
        <form className="ws-form" onSubmit={onSubmit}>
          <div className="ws-field">
            <Label htmlFor="ws-report-reason">{t.reason}</Label>
            <Input
              id="ws-report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={t.reasonPlaceholder}
              maxLength={80}
              required
            />
          </div>
          <div className="ws-field">
            <Label htmlFor="ws-report-details">{t.details}</Label>
            <Textarea
              id="ws-report-details"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder={t.detailsPlaceholder}
              maxLength={600}
              rows={3}
            />
          </div>
          {(validation || errorCode) && (
            <p className="ws-error" role="alert">
              {validation ?? (errorCode ? errors[errorCode] : "")}
            </p>
          )}
          <Button type="submit" variant="destructive" disabled={report.isPending}>
            {report.isPending ? t.sending : t.submit}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
