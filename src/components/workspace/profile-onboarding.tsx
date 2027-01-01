import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Language } from "@/components/landing/content";
import { useSaveProfile } from "@/lib/product/hooks";
import type { Profile } from "@/lib/product/types";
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

  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [university, setUniversity] = useState(profile?.university ?? "");
  const [major, setMajor] = useState(profile?.major ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [skills, setSkills] = useState((profile?.skills ?? []).join(", "));
  const [interests, setInterests] = useState((profile?.interests ?? []).join(", "));

  const saveErrorCode = save.data && !save.data.ok ? save.data.code : null;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate({
      display_name: displayName,
      university,
      major,
      bio,
      skills: toTagList(skills),
      interests: toTagList(interests),
      language,
      onboarding_completed: true,
    });
  }

  return (
    <section className="ws-card ws-onboarding" aria-labelledby="ws-onboarding-title">
      <span className="ws-eyebrow">{editing ? overview.editProfile : t.eyebrow}</span>
      <h2 id="ws-onboarding-title">{editing ? overview.editProfile : t.title}</h2>
      <p className="ws-muted">{t.text}</p>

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
