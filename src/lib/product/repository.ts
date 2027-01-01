import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProjectFilter } from "@/components/landing/content";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { rankTeammates } from "./matching";
import type {
  ApplicationWithNames,
  DataResult,
  MatchTarget,
  ProductErrorCode,
  Profile,
  ProfileInput,
  ProjectApplication,
  ProjectInput,
  ProjectMember,
  ProjectPatch,
  ProjectRecord,
  ProjectWithContext,
  TeammateMatch,
  WorkspaceApplications,
  WorkspaceData,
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
  else if (code === "PGRST116") normalized = "not_found";
  else if (code === "23505" || code === "22P02" || code === "23514") normalized = "validation";
  else if (message.includes("Project is full")) normalized = "full";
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
      this.client.from("project_members").select("project_id, user_id"),
      this.client.auth.getUser(),
      this.client.from("profiles").select("id, display_name"),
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

    const members = (membersResult.data ?? []) as Pick<ProjectMember, "project_id" | "user_id">[];
    const appliedIds = new Set(
      ((ownApplications.data ?? []) as Pick<ProjectApplication, "project_id">[]).map(
        (row) => row.project_id,
      ),
    );
    const names = new Map(
      ((profilesResult.data ?? []) as { id: string; display_name: string }[]).map((row) => [
        row.id,
        row.display_name,
      ]),
    );

    return ok(
      ((projectsResult.data ?? []) as ProjectRecord[]).map((project) => ({
        project,
        ownerName: names.get(project.owner_id) ?? null,
        memberCount: members.filter((m) => m.project_id === project.id).length,
        isMember: members.some((m) => m.project_id === project.id && m.user_id === currentUserId),
        hasApplied: appliedIds.has(project.id),
        canReview: currentUserId === project.owner_id,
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
        .select("project_id, user_id")
        .eq("project_id", project.id),
      this.client.from("profiles").select("id, display_name"),
    ]);
    if (membersResult.error) return fail(membersResult.error);

    const members = (membersResult.data ?? []) as Pick<ProjectMember, "project_id" | "user_id">[];
    const names = new Map(
      ((profilesResult.data ?? []) as { id: string; display_name: string }[]).map((row) => [
        row.id,
        row.display_name,
      ]),
    );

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
    if (!target) {
      const profile = await this.getProfile(userId);
      if (profile.ok && profile.data) {
        effectiveTarget = { skills: profile.data.skills, interests: profile.data.interests };
      }
    }

    const profiles = await this.listProfiles({ completedOnly: true, limit: 100 });
    if (!profiles.ok) return profiles;
    return ok(rankTeammates(profiles.data, effectiveTarget, { excludeUserId: userId, limit }));
  }

  async getWorkspaceData(userId: string): Promise<DataResult<WorkspaceData>> {
    const [profile, projects, applications] = await Promise.all([
      this.getProfile(userId),
      this.listProjects("all"),
      this.listApplications(userId),
    ]);
    if (!profile.ok) return profile;
    if (!projects.ok) return projects;
    if (!applications.ok) return applications;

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
    const enrichedProjects = projects.data.map((item) =>
      item.canReview
        ? { ...item, applications: receivedByProject.get(item.project.id) ?? [] }
        : item,
    );

    return ok({
      profile: profile.data,
      projects: enrichedProjects,
      matches: matches.data,
      applications: applications.data,
    });
  }
}

/** Returns null when Supabase env vars are absent; callers must show an honest setup state. */
export async function getProductRepository(): Promise<ProductRepository | null> {
  if (!supabaseConfigured) return null;
  const client = await getSupabase();
  return client ? new SupabaseProductRepository(client) : null;
}

export { notConfigured as productNotConfigured };
