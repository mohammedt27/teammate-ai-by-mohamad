import type { LanguageCode, ProfileInput, ProfileRole, ProjectInput, ProjectType } from "./types";
import { cleanTags } from "./matching";

const CATEGORIES: readonly ProjectType[] = ["ai", "green", "community"];
const PROFILE_ROLES: readonly ProfileRole[] = ["owner", "collaborator"];

export function isProjectType(value: unknown): value is ProjectType {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

export function isLanguageCode(value: unknown): value is LanguageCode {
  return value === "ar" || value === "en";
}

export function isProfileRole(value: unknown): value is ProfileRole {
  return typeof value === "string" && (PROFILE_ROLES as readonly string[]).includes(value);
}

/** Only allow http(s) links for optional portfolio/cover URLs. */
export function isHttpUrl(value: string): boolean {
  return /^https?:\/\/[^\s]+$/i.test(value.trim());
}

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: "validation";
}

export function validateProfileInput(input: ProfileInput): ValidationResult<ProfileInput> {
  const display_name = input.display_name?.trim() ?? "";
  if (display_name.length < 2 || display_name.length > 80)
    return { ok: false, error: "validation" };
  if ((input.bio?.length ?? 0) > 600) return { ok: false, error: "validation" };
  const university = input.university?.trim() ?? "";
  const major = input.major?.trim() ?? "";
  if (university.length > 120 || major.length > 120) return { ok: false, error: "validation" };
  if (!isLanguageCode(input.language)) return { ok: false, error: "validation" };
  if (!isProfileRole(input.profile_role)) return { ok: false, error: "validation" };
  const avatar_url = (input.avatar_url ?? "").trim();
  const project_idea = (input.project_idea ?? "").trim();
  const looking_for = (input.looking_for ?? "").trim();
  const portfolio_url = (input.portfolio_url ?? "").trim();
  if (avatar_url.length > 500 || project_idea.length > 600)
    return { ok: false, error: "validation" };
  if (looking_for.length > 300 || portfolio_url.length > 300)
    return { ok: false, error: "validation" };
  if (portfolio_url && !isHttpUrl(portfolio_url)) return { ok: false, error: "validation" };

  return {
    ok: true,
    data: {
      display_name,
      bio: input.bio?.trim() ?? "",
      university,
      major,
      skills: cleanTags(input.skills ?? []),
      interests: cleanTags(input.interests ?? []),
      language: input.language,
      profile_role: input.profile_role,
      avatar_url,
      project_idea,
      looking_for,
      portfolio_url,
      onboarding_completed: Boolean(input.onboarding_completed),
    },
  };
}

export function validateProjectInput(input: ProjectInput): ValidationResult<ProjectInput> {
  const title = input.title?.trim() ?? "";
  const summary = input.summary?.trim() ?? "";
  if (title.length < 3 || title.length > 120) return { ok: false, error: "validation" };
  if (summary.length < 10 || summary.length > 1200) return { ok: false, error: "validation" };
  if (!isProjectType(input.category)) return { ok: false, error: "validation" };
  if (!Number.isInteger(input.max_members) || input.max_members < 2 || input.max_members > 50) {
    return { ok: false, error: "validation" };
  }
  const cover_url = (input.cover_url ?? "").trim();
  if (cover_url.length > 500) return { ok: false, error: "validation" };
  if (cover_url && !isHttpUrl(cover_url)) return { ok: false, error: "validation" };

  return {
    ok: true,
    data: {
      title,
      summary,
      category: input.category,
      required_skills: cleanTags(input.required_skills ?? []),
      max_members: input.max_members,
      cover_url,
    },
  };
}

export function validateApplicationMessage(message: string): boolean {
  return (message?.length ?? 0) <= 600;
}
