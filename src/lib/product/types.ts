import type { ProjectType } from "@/components/landing/content";

export type { ProjectType };

export type LanguageCode = "ar" | "en";
export type ProfileRole = "owner" | "collaborator";
export type ProjectStatus = "recruiting" | "active" | "completed";
export type ApplicationStatus = "pending" | "accepted" | "rejected";

export interface Profile {
  id: string;
  display_name: string;
  bio: string;
  university: string;
  major: string;
  skills: string[];
  interests: string[];
  language: LanguageCode;
  profile_role: ProfileRole | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  owner_id: string;
  title: string;
  summary: string;
  category: ProjectType;
  required_skills: string[];
  status: ProjectStatus;
  max_members: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  project_id: string;
  user_id: string;
  role: "owner" | "member";
  joined_at: string;
}

export interface ProjectApplication {
  id: string;
  project_id: string;
  applicant_id: string;
  message: string;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
}

export interface ProfileInput {
  display_name: string;
  bio: string;
  university: string;
  major: string;
  skills: string[];
  interests: string[];
  language: LanguageCode;
  profile_role: ProfileRole;
  onboarding_completed: boolean;
}

export interface ProjectInput {
  title: string;
  summary: string;
  category: ProjectType;
  required_skills: string[];
  max_members: number;
}

export interface ProjectPatch {
  title?: string;
  summary?: string;
  category?: ProjectType;
  required_skills?: string[];
  max_members?: number;
  status?: ProjectStatus;
}

export interface MatchTarget {
  skills?: readonly string[];
  interests?: readonly string[];
}

export interface TeammateMatch {
  profile: Profile;
  score: number;
  matchedSkills: string[];
  complementarySkills: string[];
  matchedInterests: string[];
  reason:
    | "shared_and_complementary"
    | "shared_skills"
    | "complementary_skills"
    | "shared_interests"
    | "profile";
}

export type ProductErrorCode =
  | "not_configured"
  | "unauthenticated"
  | "not_found"
  | "permission_denied"
  | "full"
  | "validation"
  | "generic";

export type DataResult<T> =
  { ok: true; data: T } | { ok: false; code: ProductErrorCode; message?: string };

export interface ApplicationWithNames extends ProjectApplication {
  project_title: string | null;
  applicant_name: string | null;
}

export interface WorkspaceApplications {
  sent: ApplicationWithNames[];
  received: ApplicationWithNames[];
}

export interface ProjectWithContext {
  project: ProjectRecord;
  ownerName: string | null;
  memberCount: number;
  isMember: boolean;
  hasApplied: boolean;
  canReview: boolean;
  /** Included only for projects owned by the current user. */
  applications?: ApplicationWithNames[] | undefined;
}

export interface WorkspaceData {
  profile: Profile | null;
  projects: ProjectWithContext[];
  matches: TeammateMatch[];
  applications: WorkspaceApplications;
}
