import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProjectFilter } from "@/components/landing/content";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { rankTeammates } from "./matching";
import type {
  ApplicationWithNames,
  DataResult,
  MatchTarget,
  NotificationRecord,
  ProductErrorCode,
  Profile,
  ProfileInput,
  ProjectApplication,
  ProjectInput,
  ProjectInvite,
  ProjectMember,
  ProjectMemberInfo,
  ProjectMessage,
  ProjectPatch,
  ProjectRecord,
  ProjectWithContext,
  PublicStats,
  ReportInput,
  TeammateMatch,
  WorkspaceApplications,
  WorkspaceData,
  WorkspaceInvites,
} from "./types";
import {
  validateApplicationMessage,
  validateProfileInput,
  validateProjectInput,
} from "./validation";

export interface ProductRepository {
  getProfile(userId: string): Promise<DataResult<Profile | null>>;
  saveProfile(userId: string, input: ProfileInput): Promise<DataResult<Profile>>;
  listProfiles(options?: {
    completedOnly?: boolean;
    limit?: number;
  }): Promise<DataResult<Profile[]>>;
  listProjects(filter?: ProjectFilter): Promise<DataResult<ProjectWithContext[]>>;
  getProject(id: string): Promise<DataResult<ProjectWithContext>>;
  createProject(ownerId: string, input: ProjectInput): Promise<DataResult<ProjectRecord>>;
  updateProject(
    id: string,
    ownerId: string,
    patch: ProjectPatch,
  ): Promise<DataResult<ProjectRecord>>;
  deleteProject(id: string, ownerId: string): Promise<DataResult<null>>;
  applyToProject(
    projectId: string,
    applicantId: string,
    message: string,
  ): Promise<DataResult<ProjectApplication>>;
  respondToApplication(
    applicationId: string,
    ownerId: string,
    accept: boolean,
  ): Promise<DataResult<ProjectApplication>>;
  withdrawApplication(applicationId: string, applicantId: string): Promise<DataResult<null>>;
  leaveProject(projectId: string, userId: string): Promise<DataResult<null>>;
  listApplications(userId: string): Promise<DataResult<WorkspaceApplications>>;
  recommendTeammates(
    userId: string,
    target?: MatchTarget,
    limit?: number,
  ): Promise<DataResult<TeammateMatch[]>>;
  getWorkspaceData(userId: string): Promise<DataResult<WorkspaceData>>;
  listNotifications(userId: string): Promise<DataResult<NotificationRecord[]>>;
  markNotificationRead(id: string, userId: string): Promise<DataResult<null>>;
  markAllNotificationsRead(userId: string): Promise<DataResult<null>>;
  listProjectMessages(projectId: string): Promise<DataResult<ProjectMessage[]>>;
  sendProjectMessage(
    projectId: string,
    userId: string,
    body: string,
  ): Promise<DataResult<ProjectMessage>>;
  listInvites(userId: string): Promise<DataResult<WorkspaceInvites>>;
  createInvite(
    projectId: string,
    inviterId: string,
    inviteeId: string,
  ): Promise<DataResult<ProjectInvite>>;
  respondToInvite(
    inviteId: string,
    userId: string,
    accept: boolean,
  ): Promise<DataResult<ProjectInvite>>;
  removeProjectMember(
    projectId: string,
    ownerId: string,
    memberId: string,
  ): Promise<DataResult<null>>;
  updateMemberTitle(
    projectId: string,
    ownerId: string,
    memberId: string,
    title: string,
  ): Promise<DataResult<null>>;
  createReport(reporterId: string, input: ReportInput): Promise<DataResult<null>>;
  listBlockedIds(userId: string): Promise<DataResult<string[]>>;
  blockUser(blockerId: string, blockedId: string): Promise<DataResult<null>>;
  unblockUser(blockerId: string, blockedId: string): Promise<DataResult<null>>;
  getPublicStats(): Promise<DataResult<PublicStats>>;
}

const notConfigured: DataResult<never> = {
  ok: false,
  code: "not_configured",
};

function fail(err: unknown): DataResult<never> {
  const e = err as { code?: string; message?: string; status?: number } | null;
  const code = e?.code ?? "";
  const message = e?.message ?? "";
  let normalized: ProductErrorCode = "generic";

  if (code === "42501" || e?.status === 403) normalized = "permission_denied";
  else if (code === "42703" || code === "PGRST204") normalized = "schema_outdated";
  else if (code === "PGRST116") normalized = "not_found";
  else if (code === "23505" || code === "22P02" || code === "23514") normalized = "validation";
  else if (message.includes("Project is full")) normalized = "full";
  else if (message.toLowerCase().includes("rate limit")) normalized = "rate_limited";
  else if (message.toLowerCase().includes("session")) normalized = "unauthenticated";

  return message ? { ok: false, code: normalized, message } : { ok: false, code: normalized };
}

function ok<T>(data: T): DataResult<T> {
  return { ok: true, data };
}

export class SupabaseProductRepository implements ProductRepository {
  constructor(private readonly client: SupabaseClient) {}

  private async currentUserId(): Promise<string | null> {
    const { data, error } = await this.client.auth.getUser();
    return error ? null : (data.user?.id ?? null);
  }

  async getProfile(userId: string): Promise<DataResult<Profile | null>> {
    const { data, error } = await this.client
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error) return fail(error);
    return ok((data as Profile | null) ?? null);
  }

  async saveProfile(userId: string, input: ProfileInput): Promise<DataResult<Profile>> {
    const validated = validateProfileInput(input);
    if (!validated.ok || !validated.data) return fail({ code: "23514" });

    const { data, error } = await this.client
      .from("profiles")
      .upsert({ id: userId, ...validated.data }, { onConflict: "id" })
      .select("*")
      .single();
    if (error) return fail(error);
    return ok(data as Profile);
  }

  async listProfiles(
    options: { completedOnly?: boolean; limit?: number } = {},
  ): Promise<DataResult<Profile[]>> {
    const { completedOnly = true, limit = 100 } = options;
    let query = this.client
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (completedOnly) query = query.eq("onboarding_completed", true);

    const { data, error } = await query;
    if (error) return fail(error);
    return ok((data ?? []) as Profile[]);
  }

  async listProjects(filter: ProjectFilter = "all"): Promise<DataResult<ProjectWithContext[]>> {
    let query = this.client
      .from("projects")
      .select("*")
      .in("status", ["recruiting", "active"])
      .order("created_at", { ascending: false });
    if (filter !== "all") query = query.eq("category", filter);

    const [projectsResult, membersResult, authResult, profilesResult] = await Promise.all([
      query,
      this.client.from("project_members").select("project_id, user_id, role, title, joined_at"),
      this.client.auth.getUser(),
      this.client.from("profiles").select("id, display_name, avatar_url"),
    ]);

    if (projectsResult.error) return fail(projectsResult.error);
    const currentUserId = authResult.data.user?.id ?? null;
    const ownApplications = currentUserId
      ? await this.client
          .from("project_applications")
          .select("project_id, applicant_id, status")
          .eq("applicant_id", currentUserId)
      : { data: [], error: null };
    if (ownApplications.error) return fail(ownApplications.error);

    const members = (membersResult.data ?? []) as ProjectMember[];
    const appliedIds = new Set(
      ((ownApplications.data ?? []) as Pick<ProjectApplication, "project_id">[]).map(
        (row) => row.project_id,
      ),
    );
    const profileMap = new Map(
      (
        (profilesResult.data ?? []) as {
          id: string;
          display_name: string;
          avatar_url?: string;
        }[]
      ).map((row) => [row.id, row]),
    );
    const memberInfo = (projectId: string): ProjectMemberInfo[] =>
      members
        .filter((m) => m.project_id === projectId)
        .map((m) => ({
          user_id: m.user_id,
          display_name: profileMap.get(m.user_id)?.display_name ?? "",
          avatar_url: profileMap.get(m.user_id)?.avatar_url ?? "",
          role: m.role,
          title: m.title ?? "",
          joined_at: m.joined_at,
        }));

    return ok(
      ((projectsResult.data ?? []) as ProjectRecord[]).map((project) => ({
        project,
        ownerName: profileMap.get(project.owner_id)?.display_name ?? null,
        memberCount: members.filter((m) => m.project_id === project.id).length,
        isMember: members.some((m) => m.project_id === project.id && m.user_id === currentUserId),
        hasApplied: appliedIds.has(project.id),
        canReview: currentUserId === project.owner_id,
        members: memberInfo(project.id),
      })),
    );
  }

  async getProject(id: string): Promise<DataResult<ProjectWithContext>> {
    const { data, error } = await this.client
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) return fail(error);
    if (!data) return fail({ code: "PGRST116" });

    const project = data as ProjectRecord;
    const currentUserId = await this.currentUserId();
    const [membersResult, profilesResult] = await Promise.all([
      this.client
        .from("project_members")
        .select("project_id, user_id, role, title, joined_at")
        .eq("project_id", project.id),
      this.client.from("profiles").select("id, display_name, avatar_url"),
    ]);
    if (membersResult.error) return fail(membersResult.error);

    const members = (membersResult.data ?? []) as ProjectMember[];
    const profileRows = (profilesResult.data ?? []) as {
      id: string;
      display_name: string;
      avatar_url?: string;
    }[];
    const names = new Map(profileRows.map((row) => [row.id, row.display_name]));
    const avatars = new Map(profileRows.map((row) => [row.id, row.avatar_url ?? ""]));
    const memberInfos: ProjectMemberInfo[] = members.map((m) => ({
      user_id: m.user_id,
      display_name: names.get(m.user_id) ?? "",
      avatar_url: avatars.get(m.user_id) ?? "",
      role: m.role,
      title: m.title ?? "",
      joined_at: m.joined_at,
    }));

    const canReview = currentUserId === project.owner_id;
    const ownApps = currentUserId
      ? await this.client
          .from("project_applications")
          .select("id, status")
          .eq("project_id", project.id)
          .eq("applicant_id", currentUserId)
          .maybeSingle()
      : { data: null, error: null };
    if (ownApps.error) return fail(ownApps.error);

    let applications: ApplicationWithNames[] | undefined;
    if (canReview) {
      const appsResult = await this.client
        .from("project_applications")
        .select("*")
        .eq("project_id", project.id)
        .order("created_at", { ascending: false });
      if (appsResult.error) return fail(appsResult.error);
      applications = ((appsResult.data ?? []) as ProjectApplication[]).map((app) => ({
        ...app,
        project_title: project.title,
        applicant_name: names.get(app.applicant_id) ?? null,
      }));
    }

    return ok({
      project,
      ownerName: names.get(project.owner_id) ?? null,
      memberCount: members.length,
      isMember: members.some((m) => m.user_id === currentUserId),
      hasApplied: Boolean(ownApps.data),
      canReview,
      applications,
      members: memberInfos,
    });
  }

  async createProject(ownerId: string, input: ProjectInput): Promise<DataResult<ProjectRecord>> {
    const validated = validateProjectInput(input);
    if (!validated.ok || !validated.data) return fail({ code: "23514" });

    const { data, error } = await this.client
      .from("projects")
      .insert({ owner_id: ownerId, ...validated.data })
      .select("*")
      .single();
    if (error) return fail(error);
    return ok(data as ProjectRecord);
  }

  async updateProject(
    id: string,
    ownerId: string,
    patch: ProjectPatch,
  ): Promise<DataResult<ProjectRecord>> {
    const validated = validateProjectInput({
      title: patch.title ?? "Valid title",
      summary: patch.summary ?? "Valid summary text",
      category: patch.category ?? "ai",
      required_skills: patch.required_skills ?? [],
      max_members: patch.max_members ?? 5,
      cover_url: patch.cover_url ?? "",
    });
    if (!validated.ok || !validated.data) return fail({ code: "23514" });

    const update: Record<string, unknown> = {};
    if (patch["title"] !== undefined) update["title"] = validated.data.title;
    if (patch["summary"] !== undefined) update["summary"] = validated.data.summary;
    if (patch["category"] !== undefined) update["category"] = validated.data.category;
    if (patch["required_skills"] !== undefined)
      update["required_skills"] = validated.data.required_skills;
    if (patch["max_members"] !== undefined) update["max_members"] = validated.data.max_members;
    if (patch["status"] !== undefined) update["status"] = patch["status"];
    if (patch["cover_url"] !== undefined) update["cover_url"] = validated.data.cover_url;

    const { data, error } = await this.client
      .from("projects")
      .update(update)
      .eq("id", id)
      .eq("owner_id", ownerId)
      .select("*")
      .maybeSingle();
    if (error) return fail(error);
    if (!data) return fail({ code: "PGRST116" });
    return ok(data as ProjectRecord);
  }

  async deleteProject(id: string, ownerId: string): Promise<DataResult<null>> {
    const { data, error } = await this.client
      .from("projects")
      .delete()
      .eq("id", id)
      .eq("owner_id", ownerId)
      .select("id");
    if (error) return fail(error);
    if (!data?.length) return fail({ code: "PGRST116" });
    return ok(null);
  }

  async applyToProject(
    projectId: string,
    applicantId: string,
    message: string,
  ): Promise<DataResult<ProjectApplication>> {
    if (!validateApplicationMessage(message)) return fail({ code: "23514" });
    const { data, error } = await this.client
      .from("project_applications")
      .insert({ project_id: projectId, applicant_id: applicantId, message: message.trim() })
      .select("*")
      .single();
    if (error) return fail(error);
    return ok(data as ProjectApplication);
  }

  async respondToApplication(
    applicationId: string,
    ownerId: string,
    accept: boolean,
  ): Promise<DataResult<ProjectApplication>> {
    const { data: existing, error: fetchError } = await this.client
      .from("project_applications")
      .select("*")
      .eq("id", applicationId)
      .maybeSingle();
    if (fetchError) return fail(fetchError);
    if (!existing) return fail({ code: "PGRST116" });

    const { data: project, error: projectError } = await this.client
      .from("projects")
      .select("id, owner_id")
      .eq("id", (existing as ProjectApplication).project_id)
      .maybeSingle();
    if (projectError) return fail(projectError);
    if (!project || (project as { owner_id: string }).owner_id !== ownerId) {
      return fail({ code: "42501" });
    }

    const { data, error } = await this.client
      .from("project_applications")
      .update({ status: accept ? "accepted" : "rejected" })
      .eq("id", applicationId)
      .select("*")
      .single();
    if (error) return fail(error);
    return ok(data as ProjectApplication);
  }

  async withdrawApplication(applicationId: string, applicantId: string): Promise<DataResult<null>> {
    const { data, error } = await this.client
      .from("project_applications")
      .delete()
      .eq("id", applicationId)
      .eq("applicant_id", applicantId)
      .eq("status", "pending")
      .select("id");
    if (error) return fail(error);
    if (!data?.length) return fail({ code: "PGRST116" });
    return ok(null);
  }

  async leaveProject(projectId: string, userId: string): Promise<DataResult<null>> {
    const { data: project, error: projectError } = await this.client
      .from("projects")
      .select("owner_id")
      .eq("id", projectId)
      .maybeSingle();
    if (projectError) return fail(projectError);
    if (!project) return fail({ code: "PGRST116" });
    if ((project as { owner_id: string }).owner_id === userId) return fail({ code: "42501" });

    const { data, error } = await this.client
      .from("project_members")
      .delete()
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .select("project_id");
    if (error) return fail(error);
    if (!data?.length) return fail({ code: "PGRST116" });
    return ok(null);
  }

  async listApplications(userId: string): Promise<DataResult<WorkspaceApplications>> {
    const [sentResult, ownedResult, profilesResult] = await Promise.all([
      this.client
        .from("project_applications")
        .select("*")
        .eq("applicant_id", userId)
        .order("created_at", { ascending: false }),
      this.client.from("projects").select("id, title").eq("owner_id", userId),
      this.client.from("profiles").select("id, display_name"),
    ]);
    if (sentResult.error) return fail(sentResult.error);
    if (ownedResult.error) return fail(ownedResult.error);

    const owned = (ownedResult.data ?? []) as { id: string; title: string }[];
    const receivedResult = owned.length
      ? await this.client
          .from("project_applications")
          .select("*")
          .in(
            "project_id",
            owned.map((p) => p.id),
          )
          .order("created_at", { ascending: false })
      : { data: [], error: null };
    if (receivedResult.error) return fail(receivedResult.error);

    const titles = new Map(owned.map((p) => [p.id, p.title]));
    const names = new Map(
      ((profilesResult.data ?? []) as { id: string; display_name: string }[]).map((row) => [
        row.id,
        row.display_name,
      ]),
    );
    const withNames = (rows: ProjectApplication[]): ApplicationWithNames[] =>
      rows.map((row) => ({
        ...row,
        project_title: titles.get(row.project_id) ?? null,
        applicant_name: names.get(row.applicant_id) ?? null,
      }));

    return ok({
      sent: withNames((sentResult.data ?? []) as ProjectApplication[]),
      received: withNames((receivedResult.data ?? []) as ProjectApplication[]),
    });
  }

  async recommendTeammates(
    userId: string,
    target?: MatchTarget,
    limit = 12,
  ): Promise<DataResult<TeammateMatch[]>> {
    let effectiveTarget: MatchTarget = target ?? {};
    let preferRole: Profile["profile_role"] = null;
    if (!target) {
      const profile = await this.getProfile(userId);
      if (profile.ok && profile.data) {
        effectiveTarget = { skills: profile.data.skills, interests: profile.data.interests };
        preferRole = profile.data.profile_role ?? null;
      }
    }

    const profiles = await this.listProfiles({ completedOnly: true, limit: 100 });
    if (!profiles.ok) return profiles;
    const blocked = await this.listBlockedIds(userId);
    const blockedIds = new Set(blocked.ok ? blocked.data : []);
    const ranked = rankTeammates(
      profiles.data.filter((profile) => !blockedIds.has(profile.id)),
      effectiveTarget,
      {
        excludeUserId: userId,
        limit,
        preferRole: preferRole === "owner" ? "collaborator" : "owner",
      },
    );
    return ok(ranked);
  }

  async getWorkspaceData(userId: string): Promise<DataResult<WorkspaceData>> {
    const [profile, projects, applications, invitesResult, blocked] = await Promise.all([
      this.getProfile(userId),
      this.listProjects("all"),
      this.listApplications(userId),
      this.listInvites(userId),
      this.listBlockedIds(userId),
    ]);
    if (!profile.ok) return profile;
    if (!projects.ok) return projects;
    if (!applications.ok) return applications;
    const blockedIds = new Set(blocked.ok ? blocked.data : []);
    const invites: WorkspaceInvites = invitesResult.ok
      ? invitesResult.data
      : { received: [], sent: [] };

    const matches = await this.recommendTeammates(
      userId,
      profile.data ? { skills: profile.data.skills, interests: profile.data.interests } : {},
    );
    if (!matches.ok) return matches;

    // Attach received applications to owned projects so the review count and
    // inline review list stay in sync with the applications tab.
    const receivedByProject = new Map<string, ApplicationWithNames[]>();
    for (const application of applications.data.received) {
      const list = receivedByProject.get(application.project_id) ?? [];
      list.push(application);
      receivedByProject.set(application.project_id, list);
    }
    const enrichedProjects = projects.data
      .filter((item) => item.project.owner_id === userId || !blockedIds.has(item.project.owner_id))
      .map((item) =>
        item.canReview
          ? { ...item, applications: receivedByProject.get(item.project.id) ?? [] }
          : item,
      );

    return ok({
      profile: profile.data,
      projects: enrichedProjects,
      matches: matches.data,
      applications: applications.data,
      invites,
      blockedIds: Array.from(blockedIds),
    });
  }

  async listNotifications(userId: string): Promise<DataResult<NotificationRecord[]>> {
    const { data, error } = await this.client
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return fail(error);
    const rows = (data ?? []) as NotificationRecord[];
    const projectIds = Array.from(
      new Set(rows.map((row) => row.project_id).filter((id): id is string => Boolean(id))),
    );
    const actorIds = Array.from(
      new Set(rows.map((row) => row.actor_id).filter((id): id is string => Boolean(id))),
    );
    const titles = new Map<string, string>();
    const names = new Map<string, string>();
    if (projectIds.length) {
      const projects = await this.client.from("projects").select("id, title").in("id", projectIds);
      for (const row of (projects.data ?? []) as { id: string; title: string }[]) {
        titles.set(row.id, row.title);
      }
    }
    if (actorIds.length) {
      const profiles = await this.client
        .from("profiles")
        .select("id, display_name")
        .in("id", actorIds);
      for (const row of (profiles.data ?? []) as { id: string; display_name: string }[]) {
        names.set(row.id, row.display_name);
      }
    }
    return ok(
      rows.map((row) => ({
        ...row,
        project_title: row.project_id ? (titles.get(row.project_id) ?? null) : null,
        actor_name: row.actor_id ? (names.get(row.actor_id) ?? null) : null,
      })),
    );
  }

  async markNotificationRead(id: string, userId: string): Promise<DataResult<null>> {
    const { error } = await this.client
      .from("notifications")
      .update({ read: true })
      .eq("id", id)
      .eq("user_id", userId)
      .select("id");
    if (error) return fail(error);
    return ok(null);
  }

  async markAllNotificationsRead(userId: string): Promise<DataResult<null>> {
    const { error } = await this.client
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false)
      .select("id");
    if (error) return fail(error);
    return ok(null);
  }

  async listProjectMessages(projectId: string): Promise<DataResult<ProjectMessage[]>> {
    const { data, error } = await this.client
      .from("project_messages")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true })
      .limit(200);
    if (error) return fail(error);
    const rows = (data ?? []) as ProjectMessage[];
    const authorIds = Array.from(new Set(rows.map((row) => row.author_id)));
    const map = new Map<string, { display_name: string; avatar_url: string }>();
    if (authorIds.length) {
      const profiles = await this.client
        .from("profiles")
        .select("id, display_name, avatar_url")
        .in("id", authorIds);
      for (const row of (profiles.data ?? []) as {
        id: string;
        display_name: string;
        avatar_url?: string;
      }[]) {
        map.set(row.id, { display_name: row.display_name, avatar_url: row.avatar_url ?? "" });
      }
    }
    return ok(
      rows.map((row) => ({
        ...row,
        author_name: map.get(row.author_id)?.display_name ?? null,
        author_avatar: map.get(row.author_id)?.avatar_url ?? null,
      })),
    );
  }

  async sendProjectMessage(
    projectId: string,
    userId: string,
    body: string,
  ): Promise<DataResult<ProjectMessage>> {
    const trimmed = body.trim();
    if (trimmed.length < 1 || trimmed.length > 1000) return fail({ code: "23514" });
    const { data, error } = await this.client
      .from("project_messages")
      .insert({ project_id: projectId, author_id: userId, body: trimmed })
      .select("*")
      .single();
    if (error) return fail(error);
    return ok(data as ProjectMessage);
  }

  async listInvites(userId: string): Promise<DataResult<WorkspaceInvites>> {
    const [receivedResult, sentResult, projectsResult, profilesResult] = await Promise.all([
      this.client
        .from("project_invites")
        .select("*")
        .eq("invitee_id", userId)
        .order("created_at", { ascending: false }),
      this.client
        .from("project_invites")
        .select("*")
        .eq("inviter_id", userId)
        .order("created_at", { ascending: false }),
      this.client.from("projects").select("id, title"),
      this.client.from("profiles").select("id, display_name"),
    ]);
    if (receivedResult.error) return fail(receivedResult.error);
    if (sentResult.error) return fail(sentResult.error);
    const titles = new Map(
      ((projectsResult.data ?? []) as { id: string; title: string }[]).map((row) => [
        row.id,
        row.title,
      ]),
    );
    const names = new Map(
      ((profilesResult.data ?? []) as { id: string; display_name: string }[]).map((row) => [
        row.id,
        row.display_name,
      ]),
    );
    const enrich = (rows: ProjectInvite[]): ProjectInvite[] =>
      rows.map((row) => ({
        ...row,
        project_title: titles.get(row.project_id) ?? null,
        inviter_name: names.get(row.inviter_id) ?? null,
        invitee_name: names.get(row.invitee_id) ?? null,
      }));
    return ok({
      received: enrich((receivedResult.data ?? []) as ProjectInvite[]),
      sent: enrich((sentResult.data ?? []) as ProjectInvite[]),
    });
  }

  async createInvite(
    projectId: string,
    inviterId: string,
    inviteeId: string,
  ): Promise<DataResult<ProjectInvite>> {
    if (inviterId === inviteeId) return fail({ code: "23514" });
    const { data, error } = await this.client
      .from("project_invites")
      .insert({ project_id: projectId, inviter_id: inviterId, invitee_id: inviteeId })
      .select("*")
      .single();
    if (error) return fail(error);
    return ok(data as ProjectInvite);
  }

  async respondToInvite(
    inviteId: string,
    userId: string,
    accept: boolean,
  ): Promise<DataResult<ProjectInvite>> {
    const { data, error } = await this.client
      .from("project_invites")
      .update({ status: accept ? "accepted" : "declined" })
      .eq("id", inviteId)
      .eq("invitee_id", userId)
      .eq("status", "pending")
      .select("*")
      .maybeSingle();
    if (error) return fail(error);
    if (!data) return fail({ code: "PGRST116" });
    return ok(data as ProjectInvite);
  }

  async removeProjectMember(
    projectId: string,
    ownerId: string,
    memberId: string,
  ): Promise<DataResult<null>> {
    if (ownerId === memberId) return fail({ code: "42501" });
    const { data, error } = await this.client
      .from("project_members")
      .delete()
      .eq("project_id", projectId)
      .eq("user_id", memberId)
      .select("user_id");
    if (error) return fail(error);
    if (!data?.length) return fail({ code: "PGRST116" });
    return ok(null);
  }

  async updateMemberTitle(
    projectId: string,
    ownerId: string,
    memberId: string,
    title: string,
  ): Promise<DataResult<null>> {
    const trimmed = title.trim();
    if (trimmed.length > 80) return fail({ code: "23514" });
    if (ownerId === memberId) return fail({ code: "42501" });
    const { data, error } = await this.client
      .from("project_members")
      .update({ title: trimmed })
      .eq("project_id", projectId)
      .eq("user_id", memberId)
      .select("user_id");
    if (error) return fail(error);
    if (!data?.length) return fail({ code: "PGRST116" });
    return ok(null);
  }

  async createReport(reporterId: string, input: ReportInput): Promise<DataResult<null>> {
    const reason = input.reason.trim().slice(0, 80);
    const details = input.details.trim().slice(0, 600);
    if (reason.length < 2) return fail({ code: "23514" });
    if (input.target_type !== "project" && input.target_type !== "user")
      return fail({ code: "23514" });
    const { error } = await this.client.from("reports").insert({
      reporter_id: reporterId,
      target_type: input.target_type,
      target_id: input.target_id,
      reason,
      details,
    });
    if (error) return fail(error);
    return ok(null);
  }

  async listBlockedIds(userId: string): Promise<DataResult<string[]>> {
    const { data, error } = await this.client
      .from("blocks")
      .select("blocked_id")
      .eq("blocker_id", userId);
    if (error) return fail(error);
    return ok(((data ?? []) as { blocked_id: string }[]).map((row) => row.blocked_id));
  }

  async blockUser(blockerId: string, blockedId: string): Promise<DataResult<null>> {
    if (blockerId === blockedId) return fail({ code: "23514" });
    const { error } = await this.client
      .from("blocks")
      .insert({ blocker_id: blockerId, blocked_id: blockedId });
    if (error && !String((error as { code?: string }).code).includes("23505")) {
      return fail(error);
    }
    return ok(null);
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<DataResult<null>> {
    const { error } = await this.client
      .from("blocks")
      .delete()
      .eq("blocker_id", blockerId)
      .eq("blocked_id", blockedId);
    if (error) return fail(error);
    return ok(null);
  }

  async getPublicStats(): Promise<DataResult<PublicStats>> {
    const { data, error } = await this.client.rpc("get_public_stats");
    if (error) return fail(error);
    const row = (data ?? {}) as Partial<PublicStats>;
    return ok({ users: Number(row.users ?? 0), projects: Number(row.projects ?? 0) });
  }
}

/** Returns null when Supabase env vars are absent; callers must show an honest setup state. */
export async function getProductRepository(): Promise<ProductRepository | null> {
  if (!supabaseConfigured) return null;
  const client = await getSupabase();
  return client ? new SupabaseProductRepository(client) : null;
}

export { notConfigured as productNotConfigured };
