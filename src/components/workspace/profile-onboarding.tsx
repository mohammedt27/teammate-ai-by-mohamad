import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Briefcase, Upload, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Language } from "@/components/landing/content";
import { useProductSession, useSaveProfile } from "@/lib/product/hooks";
import { uploadImage, validateImageFile } from "@/lib/product/storage";
import type { Profile, ProfileRole } from "@/lib/product/types";
import { workspaceCopy } from "./workspace-copy";

function toTagList(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function ProfileOnboarding({
  language,
  profile,
  editing = false,
  onCancel,
  onSaved,
}: {
  language: Language;
  profile?: Profile | null | undefined;
  editing?: boolean;
  onCancel?: () => void;
  onSaved?: () => void;
}) {
  const t = workspaceCopy[language].onboarding;
  const overview = workspaceCopy[language].overview;
  const errors = workspaceCopy[language].errors;
  const toasts = workspaceCopy[language].toasts;
  const save = useSaveProfile();
  const { userId } = useProductSession();
  const fileInput = useRef<HTMLInputElement>(null);

  const [role, setRole] = useState<ProfileRole | null>(profile?.profile_role ?? null);
  const [step, setStep] = useState<"role" | "details">(profile?.profile_role ? "details" : "role");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [university, setUniversity] = useState(profile?.university ?? "");
  const [major, setMajor] = useState(profile?.major ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [skills, setSkills] = useState((profile?.skills ?? []).join(", "));
  const [interests, setInterests] = useState((profile?.interests ?? []).join(", "));
  const [projectIdea, setProjectIdea] = useState(profile?.project_idea ?? "");
  const [lookingFor, setLookingFor] = useState(profile?.looking_for ?? "");
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolio_url ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [roleError, setRoleError] = useState(false);

  const saveErrorCode = save.data && !save.data.ok ? save.data.code : null;

  function chooseRole(next: ProfileRole) {
    setRole(next);
    setRoleError(false);
    setStep("details");
  }

  async function onAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !userId) return;
    if (validateImageFile(file)) {
      setAvatarError(t.avatarInvalid);
      return;
    }
    setAvatarError(null);
    setUploading(true);
    const result = await uploadImage("avatars", userId, file);
    setUploading(false);
    if (!result.ok) {
      setAvatarError(errors[result.code] ?? errors.generic);
      return;
    }
    setAvatarUrl(result.data.url);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!role) {
      setRoleError(true);
      setStep("role");
      return;
    }
    save.mutate(
      {
        display_name: displayName,
        university,
        major,
        bio,
        skills: toTagList(skills),
        interests: toTagList(interests),
        language,
        profile_role: role,
        avatar_url: avatarUrl,
        project_idea: role === "owner" ? projectIdea : "",
        looking_for: role === "collaborator" ? lookingFor : "",
        portfolio_url: portfolioUrl,
        onboarding_completed: true,
      },
      {
        onSuccess: (result) => {
          if (result.ok) {
            toast.success(toasts.saved);
            onSaved?.();
          }
        },
      },
    );
  }

  if (step === "role") {
    return (
      <section className="ws-card ws-onboarding" aria-labelledby="ws-onboarding-title">
        <span className="ws-eyebrow">{editing ? overview.editProfile : t.eyebrow}</span>
        <h2 id="ws-onboarding-title">{t.roleTitle}</h2>
        <p className="ws-muted">{t.roleText}</p>

        {roleError && (
          <p className="ws-error" role="alert">
            {t.validation}
          </p>
        )}

        <div className="ws-role-choices">
          <button type="button" className="ws-role-choice" onClick={() => chooseRole("owner")}>
            <span className="ws-role-icon" aria-hidden="true">
              <Briefcase />
            </span>
            <span>
              <strong>{t.roleOwner}</strong>
              <small>{t.roleOwnerText}</small>
            </span>
          </button>
          <button
            type="button"
            className="ws-role-choice"
            onClick={() => chooseRole("collaborator")}
          >
            <span className="ws-role-icon" aria-hidden="true">
              <Users />
            </span>
            <span>
              <strong>{t.roleCollaborator}</strong>
              <small>{t.roleCollaboratorText}</small>
            </span>
          </button>
        </div>

        {onCancel && (
          <div className="ws-actions">
            <Button type="button" variant="quiet" onClick={onCancel}>
              {workspaceCopy[language].cancel}
            </Button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="ws-card ws-onboarding" aria-labelledby="ws-onboarding-title">
      <span className="ws-eyebrow">{editing ? overview.editProfile : t.eyebrow}</span>
      <h2 id="ws-onboarding-title">{editing ? overview.editProfile : t.title}</h2>
      <p className="ws-muted">{t.text}</p>

      <div className="ws-role-bar">
        <span className="ws-chip ws-chip--accent">
          {role === "owner" ? t.roleOwnerBadge : t.roleCollaboratorBadge}
        </span>
        <Button type="button" variant="quiet" size="sm" onClick={() => setStep("role")}>
          {t.changeRole}
        </Button>
      </div>

      <form className="ws-form" onSubmit={onSubmit}>
        <div className="ws-field">
          <Label>{t.avatar}</Label>
          <div className="ws-avatar-row">
            {avatarUrl ? (
              <img className="ws-avatar-preview" src={avatarUrl} alt={t.avatar} />
            ) : (
              <span className="ws-avatar-preview ws-avatar-placeholder" aria-hidden="true">
                {(displayName || "?").charAt(0).toUpperCase()}
              </span>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={(event) => void onAvatarChange(event)}
            />
            <Button
              type="button"
              variant="quiet"
              size="sm"
              disabled={uploading}
              onClick={() => fileInput.current?.click()}
            >
              <Upload size={14} />
              {uploading ? t.avatarUploading : t.avatarUpload}
            </Button>
            {avatarUrl && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setAvatarUrl("")}>
                <X size={14} />
                {t.avatarRemove}
              </Button>
            )}
          </div>
          {avatarError && (
            <p className="ws-error" role="alert">
              {avatarError}
            </p>
          )}
        </div>
        <div className="ws-field">
          <Label htmlFor="ws-display-name">{t.displayName}</Label>
          <Input
            id="ws-display-name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            minLength={2}
            maxLength={80}
            required
          />
        </div>
        <div className="ws-field-row">
          <div className="ws-field">
            <Label htmlFor="ws-university">{t.university}</Label>
            <Input
              id="ws-university"
              value={university}
              onChange={(event) => setUniversity(event.target.value)}
              maxLength={120}
            />
          </div>
          <div className="ws-field">
            <Label htmlFor="ws-major">{t.major}</Label>
            <Input
              id="ws-major"
              value={major}
              onChange={(event) => setMajor(event.target.value)}
              maxLength={120}
            />
          </div>
        </div>
        <div className="ws-field">
          <Label htmlFor="ws-bio">{t.bio}</Label>
          <Textarea
            id="ws-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            maxLength={600}
            rows={3}
          />
        </div>
        <div className="ws-field-row">
          <div className="ws-field">
            <Label htmlFor="ws-skills">{t.skills}</Label>
            <Input
              id="ws-skills"
              value={skills}
              onChange={(event) => setSkills(event.target.value)}
              placeholder={t.skillsHint}
            />
          </div>
          <div className="ws-field">
            <Label htmlFor="ws-interests">{t.interests}</Label>
            <Input
              id="ws-interests"
              value={interests}
              onChange={(event) => setInterests(event.target.value)}
              placeholder={t.skillsHint}
            />
          </div>
        </div>
        {role === "owner" && (
          <div className="ws-field">
            <Label htmlFor="ws-project-idea">{t.projectIdea}</Label>
            <Textarea
              id="ws-project-idea"
              value={projectIdea}
              onChange={(event) => setProjectIdea(event.target.value)}
              placeholder={t.projectIdeaHint}
              maxLength={600}
              rows={3}
            />
          </div>
        )}
        {role === "collaborator" && (
          <div className="ws-field">
            <Label htmlFor="ws-looking-for">{t.lookingFor}</Label>
            <Textarea
              id="ws-looking-for"
              value={lookingFor}
              onChange={(event) => setLookingFor(event.target.value)}
              placeholder={t.lookingForHint}
              maxLength={300}
              rows={2}
            />
          </div>
        )}
        <div className="ws-field">
          <Label htmlFor="ws-portfolio">{t.portfolioUrl}</Label>
          <Input
            id="ws-portfolio"
            type="url"
            dir="ltr"
            value={portfolioUrl}
            onChange={(event) => setPortfolioUrl(event.target.value)}
            placeholder={t.portfolioUrlHint}
            maxLength={300}
          />
        </div>

        {(saveErrorCode || save.isError) && (
          <p className="ws-error" role="alert">
            {saveErrorCode ? errors[saveErrorCode] : t.validation}
          </p>
        )}
        <div className="ws-actions">
          <Button type="submit" variant="hero" disabled={save.isPending}>
            {save.isPending ? t.saving : t.save}
          </Button>
          {onCancel && (
            <Button type="button" variant="quiet" onClick={onCancel}>
              {workspaceCopy[language].cancel}
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
