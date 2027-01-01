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
  avatar_url: string;
  project_idea: string;
  looking_for: string;
  portfolio_url: string;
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
  cover_url: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  project_id: string;
  user_id: string;
  role: "owner" | "member";
  title: string;
  joined_at: string;
}

export interface ProjectMemberInfo {
  user_id: string;
  display_name: string;
  avatar_url: string;
  role: "owner" | "member";
  title: string;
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
  avatar_url?: string;
  project_idea?: string;
  looking_for?: string;
  portfolio_url?: string;
  onboarding_completed: boolean;
}

export interface ProjectInput {
  title: string;
  summary: string;
  category: ProjectType;
  required_skills: string[];
  max_members: number;
  cover_url?: string;
}

export interface ProjectPatch {
  title?: string;
  summary?: string;
  category?: ProjectType;
  required_skills?: string[];
  max_members?: number;
  status?: ProjectStatus;
  cover_url?: string;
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
    | "role_complement"
    | "profile";
}

export type ProductErrorCode =
  | "not_configured"
  | "unauthenticated"
  | "not_found"
  | "permission_denied"
  | "schema_outdated"
  | "rate_limited"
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
  members?: ProjectMemberInfo[];
}

export type NotificationType =
  | "application_received"
  | "application_accepted"
  | "application_rejected"
  | "invite_received"
  | "invite_accepted"
  | "invite_declined";

export interface NotificationRecord {
  id: string;
  user_id: string;
  type: NotificationType;
  project_id: string | null;
  application_id: string | null;
  invite_id: string | null;
  actor_id: string | null;
  read: boolean;
  created_at: string;
  project_title?: string | null;
  actor_name?: string | null;
}

export interface ProjectMessage {
  id: string;
  project_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author_name?: string | null;
  author_avatar?: string | null;
}

export interface ProjectInvite {
  id: string;
  project_id: string;
  inviter_id: string;
  invitee_id: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
  project_title?: string | null;
  inviter_name?: string | null;
  invitee_name?: string | null;
}

export interface WorkspaceInvites {
  received: ProjectInvite[];
  sent: ProjectInvite[];
}

export interface ReportInput {
  target_type: "project" | "user";
  target_id: string;
  reason: string;
  details: string;
}

export interface PublicStats {
  users: number;
  projects: number;
}

export interface WorkspaceData {
  profile: Profile | null;
  projects: ProjectWithContext[];
  matches: TeammateMatch[];
  applications: WorkspaceApplications;
  invites: WorkspaceInvites;
  blockedIds: string[];
}
