import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Language, ProjectType } from "@/components/landing/content";
import {
  useApplyToProject,
  useCreateProject,
  useProductSession,
  useUpdateProject,
} from "@/lib/product/hooks";
import { uploadImage, validateImageFile } from "@/lib/product/storage";
import type { ProjectRecord, ProjectStatus } from "@/lib/product/types";
import { workspaceCopy } from "./workspace-copy";

function toTags(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function useCoverUpload(language: Language) {
  const { userId } = useProductSession();
  const t = workspaceCopy[language].onboarding;
  const errors = workspaceCopy[language].errors;
  const inputRef = useRef<HTMLInputElement>(null);
  const [coverUrl, setCoverUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !userId) return;
    if (validateImageFile(file)) {
      setError(t.avatarInvalid);
      return;
    }
    setError(null);
    setUploading(true);
    const result = await uploadImage("covers", userId, file);
    setUploading(false);
    if (!result.ok) {
      setError(errors[result.code] ?? errors.generic);
      return;
    }
    setCoverUrl(result.data.url);
  }

  return {
    inputRef,
    coverUrl,
    setCoverUrl,
    uploading,
    error,
    onChange,
    reset: () => setCoverUrl(""),
  };
}

export function CreateProjectDialog({
  language,
  open,
  onOpenChange,
}: {
  language: Language;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = workspaceCopy[language].projects;
  const errors = workspaceCopy[language].errors;
  const toasts = workspaceCopy[language].toasts;
  const uploadT = workspaceCopy[language].onboarding;
  const create = useCreateProject();
  const cover = useCoverUpload(language);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState<ProjectType>("ai");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [maxMembers, setMaxMembers] = useState(5);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    create.mutate(
      {
        title,
        summary,
        category,
        required_skills: toTags(requiredSkills),
        max_members: maxMembers,
        cover_url: cover.coverUrl,
      },
      {
        onSuccess: (result) => {
          if (result.ok) {
            toast.success(toasts.projectCreated);
            setTitle("");
            setSummary("");
            setRequiredSkills("");
            cover.reset();
            onOpenChange(false);
          }
        },
      },
    );
  }

  const errorCode = create.data && !create.data.ok ? create.data.code : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) create.reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="ws-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
        <DialogTitle>{t.createTitle}</DialogTitle>
        <DialogDescription>{t.createText}</DialogDescription>
        <form className="ws-form" onSubmit={onSubmit}>
          <div className="ws-field">
            <Label htmlFor="ws-project-title">{t.form.title}</Label>
            <Input
              id="ws-project-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={3}
              maxLength={120}
              required
            />
          </div>
          <div className="ws-field">
            <Label htmlFor="ws-project-summary">{t.form.summary}</Label>
            <Textarea
              id="ws-project-summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              minLength={10}
              maxLength={1200}
              rows={3}
              required
            />
          </div>
          <div className="ws-field-row">
            <div className="ws-field">
              <Label htmlFor="ws-project-category">{t.form.category}</Label>
              <select
                id="ws-project-category"
                className="ws-select"
                value={category}
                onChange={(event) => setCategory(event.target.value as ProjectType)}
              >
                {(["ai", "green", "community"] as const).map((option) => (
                  <option key={option} value={option}>
                    {t.categories[option]}
                  </option>
                ))}
              </select>
            </div>
            <div className="ws-field">
              <Label htmlFor="ws-project-max">{t.form.maxMembers}</Label>
              <Input
                id="ws-project-max"
                type="number"
                min={2}
                max={50}
                value={maxMembers}
                onChange={(event) => setMaxMembers(Number(event.target.value))}
                required
              />
            </div>
          </div>
          <div className="ws-field">
            <Label htmlFor="ws-project-skills">{t.form.requiredSkills}</Label>
            <Input
              id="ws-project-skills"
              value={requiredSkills}
              onChange={(event) => setRequiredSkills(event.target.value)}
            />
          </div>
          <div className="ws-field">
            <Label>{t.form.cover}</Label>
            {cover.coverUrl && (
              <img className="ws-cover-preview" src={cover.coverUrl} alt="" aria-hidden="true" />
            )}
            <input
              ref={cover.inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={(event) => void cover.onChange(event)}
            />
            <Button
              type="button"
              variant="quiet"
              size="sm"
              disabled={cover.uploading}
              onClick={() => cover.inputRef.current?.click()}
            >
              {cover.uploading ? <Upload size={14} /> : <ImageIcon size={14} />}
              {cover.uploading ? uploadT.avatarUploading : t.form.cover}
            </Button>
            {cover.error && (
              <p className="ws-error" role="alert">
                {cover.error}
              </p>
            )}
          </div>
          {errorCode && (
            <p className="ws-error" role="alert">
              {errors[errorCode]}
            </p>
          )}
          <Button type="submit" variant="hero" disabled={create.isPending}>
            {create.isPending ? t.form.submitting : t.form.submit}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EditProjectDialog({
  language,
  project,
  open,
  onOpenChange,
}: {
  language: Language;
  project: ProjectRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = workspaceCopy[language].projects;
  const errors = workspaceCopy[language].errors;
  const toasts = workspaceCopy[language].toasts;
  const uploadT = workspaceCopy[language].onboarding;
  const update = useUpdateProject();
  const cover = useCoverUpload(language);

  const [title, setTitle] = useState(project.title);
  const [summary, setSummary] = useState(project.summary);
  const [category, setCategory] = useState<ProjectType>(project.category);
  const [requiredSkills, setRequiredSkills] = useState(project.required_skills.join(", "));
  const [maxMembers, setMaxMembers] = useState(project.max_members);
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const errorCode = update.data && !update.data.ok ? update.data.code : null;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    update.mutate(
      {
        projectId: project.id,
        patch: {
          title,
          summary,
          category,
          required_skills: toTags(requiredSkills),
          max_members: maxMembers,
          status,
          cover_url: cover.coverUrl || project.cover_url,
        },
      },
      {
        onSuccess: (result) => {
          if (result.ok) {
            toast.success(toasts.projectUpdated);
            onOpenChange(false);
          }
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) update.reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="ws-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
        <DialogTitle>{t.editTitle}</DialogTitle>
        <DialogDescription>{t.editText}</DialogDescription>
        <form className="ws-form" onSubmit={onSubmit}>
          <div className="ws-field">
            <Label htmlFor="ws-edit-project-title">{t.form.title}</Label>
            <Input
              id="ws-edit-project-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={3}
              maxLength={120}
              required
            />
          </div>
          <div className="ws-field">
            <Label htmlFor="ws-edit-project-summary">{t.form.summary}</Label>
            <Textarea
              id="ws-edit-project-summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              minLength={10}
              maxLength={1200}
              rows={3}
              required
            />
          </div>
          <div className="ws-field-row">
            <div className="ws-field">
              <Label htmlFor="ws-edit-project-category">{t.form.category}</Label>
              <select
                id="ws-edit-project-category"
                className="ws-select"
                value={category}
                onChange={(event) => setCategory(event.target.value as ProjectType)}
              >
                {(["ai", "green", "community"] as const).map((option) => (
                  <option key={option} value={option}>
                    {t.categories[option]}
                  </option>
                ))}
              </select>
            </div>
            <div className="ws-field">
              <Label htmlFor="ws-edit-project-status">{t.form.status}</Label>
              <select
                id="ws-edit-project-status"
                className="ws-select"
                value={status}
                onChange={(event) => setStatus(event.target.value as ProjectStatus)}
              >
                {(["recruiting", "active", "completed"] as const).map((option) => (
                  <option key={option} value={option}>
                    {t.statuses[option]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="ws-field-row">
            <div className="ws-field">
              <Label htmlFor="ws-edit-project-max">{t.form.maxMembers}</Label>
              <Input
                id="ws-edit-project-max"
                type="number"
                min={2}
                max={50}
                value={maxMembers}
                onChange={(event) => setMaxMembers(Number(event.target.value))}
                required
              />
            </div>
            <div className="ws-field">
              <Label htmlFor="ws-edit-project-skills">{t.form.requiredSkills}</Label>
              <Input
                id="ws-edit-project-skills"
                value={requiredSkills}
                onChange={(event) => setRequiredSkills(event.target.value)}
              />
            </div>
          </div>
          <div className="ws-field">
            <Label>{t.form.cover}</Label>
            {(cover.coverUrl || project.cover_url) && (
              <img
                className="ws-cover-preview"
                src={cover.coverUrl || project.cover_url}
                alt=""
                aria-hidden="true"
              />
            )}
            <input
              ref={cover.inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={(event) => void cover.onChange(event)}
            />
            <Button
              type="button"
              variant="quiet"
              size="sm"
              disabled={cover.uploading}
              onClick={() => cover.inputRef.current?.click()}
            >
              {cover.uploading ? <Upload size={14} /> : <ImageIcon size={14} />}
              {cover.uploading ? uploadT.avatarUploading : t.form.cover}
            </Button>
            {cover.error && (
              <p className="ws-error" role="alert">
                {cover.error}
              </p>
            )}
          </div>
          {errorCode && (
            <p className="ws-error" role="alert">
              {errors[errorCode]}
            </p>
          )}
          <Button type="submit" variant="hero" disabled={update.isPending}>
            {update.isPending ? t.form.saving : t.form.save}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ApplyDialog({
  language,
  project,
  open,
  onOpenChange,
}: {
  language: Language;
  project: ProjectRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = workspaceCopy[language].projects;
  const errors = workspaceCopy[language].errors;
  const toasts = workspaceCopy[language].toasts;
  const apply = useApplyToProject();
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    apply.mutate(
      { projectId: project.id, message },
      {
        onSuccess: (result) => {
          if (result.ok) {
            toast.success(toasts.applicationSent);
            setMessage("");
            onOpenChange(false);
          }
        },
      },
    );
  }

  const errorCode = apply.data && !apply.data.ok ? apply.data.code : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) apply.reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="ws-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
        <DialogTitle>{t.applyTitle}</DialogTitle>
        <DialogDescription>
          {project.title} — {t.applyText}
        </DialogDescription>
        <form className="ws-form" onSubmit={onSubmit}>
          <div className="ws-field">
            <Label htmlFor="ws-apply-message">{t.message}</Label>
            <Textarea
              id="ws-apply-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={600}
              rows={3}
            />
          </div>
          {errorCode && (
            <p className="ws-error" role="alert">
              {errors[errorCode]}
            </p>
          )}
          <Button type="submit" variant="hero" disabled={apply.isPending}>
            {apply.isPending ? t.sending : t.send}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
