import { useState, type FormEvent } from "react";
import { Briefcase, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Language } from "@/components/landing/content";
import { useSaveProfile } from "@/lib/product/hooks";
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
}: {
  language: Language;
  profile?: Profile | null | undefined;
  editing?: boolean;
  onCancel?: () => void;
}) {
  const t = workspaceCopy[language].onboarding;
  const overview = workspaceCopy[language].overview;
  const errors = workspaceCopy[language].errors;
  const save = useSaveProfile();

  const [role, setRole] = useState<ProfileRole | null>(profile?.profile_role ?? null);
  const [step, setStep] = useState<"role" | "details">(profile?.profile_role ? "details" : "role");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [university, setUniversity] = useState(profile?.university ?? "");
  const [major, setMajor] = useState(profile?.major ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [skills, setSkills] = useState((profile?.skills ?? []).join(", "));
  const [interests, setInterests] = useState((profile?.interests ?? []).join(", "));
  const [roleError, setRoleError] = useState(false);

  const saveErrorCode = save.data && !save.data.ok ? save.data.code : null;

  function chooseRole(next: ProfileRole) {
    setRole(next);
    setRoleError(false);
    setStep("details");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!role) {
      setRoleError(true);
      setStep("role");
      return;
    }
    save.mutate({
      display_name: displayName,
      university,
      major,
      bio,
      skills: toTagList(skills),
      interests: toTagList(interests),
      language,
      profile_role: role,
      onboarding_completed: true,
    });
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
