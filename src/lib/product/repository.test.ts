import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { SupabaseProductRepository } from "./repository";
import type { Profile } from "./types";

type Row = Record<string, unknown>;
type TableName =
  | "profiles"
  | "projects"
  | "project_members"
  | "project_applications"
  | "notifications"
  | "project_messages"
  | "project_invites"
  | "reports"
  | "blocks";

interface Store {
  profiles: Row[];
  projects: Row[];
  project_members: Row[];
  project_applications: Row[];
  notifications: Row[];
  project_messages: Row[];
  project_invites: Row[];
  reports: Row[];
  blocks: Row[];
}

interface Operation {
  kind: string;
  args: unknown[];
}

class QueryBuilder {
  private ops: Operation[] = [];

  constructor(
    private readonly store: Store,
    private readonly table: TableName,
    private readonly onError?: (op: string) => Row | null | undefined,
  ) {}

  private chain(kind: string, ...args: unknown[]): this {
    this.ops.push({ kind, args });
    return this;
  }

  select(...args: unknown[]) {
    return this.chain("select", ...args);
  }
  eq(column: string, value: unknown) {
    return this.chain("eq", column, value);
  }
  in(column: string, values: unknown[]) {
    return this.chain("in", column, values);
  }
  order(column: string, opts?: unknown) {
    return this.chain("order", column, opts);
  }
  limit(count: number) {
    return this.chain("limit", count);
  }
  insert(row: Row) {
    return this.chain("insert", row);
  }
  upsert(row: Row, opts?: unknown) {
    return this.chain("upsert", row, opts);
  }
  update(patch: Row) {
    return this.chain("update", patch);
  }
  delete() {
    return this.chain("delete");
  }

  private execute(): { data: Row[] | Row | null; error: { code: string; message: string } | null } {
    const forced = this.onError?.(this.ops.map((o) => o.kind).join(","));
    if (forced === null) return { data: null, error: { code: "42501", message: "denied" } };
    if (forced && "code" in forced) {
      return { data: null, error: forced as { code: string; message: string } };
    }

    let rows = [...this.store[this.table]];
    const mutation = this.ops.find((o) =>
      ["insert", "upsert", "update", "delete"].includes(o.kind),
    );

    if (mutation?.kind === "insert" || mutation?.kind === "upsert") {
      const incoming = mutation.args[0] as Row;
      const newRow: Row = {
        id: incoming["id"] ?? `generated-${this.store[this.table].length + 1}`,
        ...(this.table === "project_applications" || this.table === "project_invites"
          ? { status: "pending" }
          : {}),
        ...incoming,
      };
      const index = rows.findIndex((r) => r["id"] === newRow["id"]);
      if (mutation.kind === "upsert" && index >= 0) rows[index] = { ...rows[index], ...newRow };
      else rows.push(newRow);
      this.store[this.table] = rows;
      return { data: [newRow], error: null };
    }

    for (const op of this.ops) {
      if (op.kind === "eq") {
        const [column, value] = op.args as [string, unknown];
        rows = rows.filter((row) => row[column] === value);
      } else if (op.kind === "in") {
        const [column, values] = op.args as [string, unknown[]];
        rows = rows.filter((row) => values.includes(row[column]));
      }
    }

    if (mutation?.kind === "update") {
      const patch = mutation.args[0] as Row;
      const pairs = rows.map((row) => [row, { ...row, ...patch }] as const);
      for (const [original, patched] of pairs) {
        const index = this.store[this.table].indexOf(original);
        if (index >= 0) this.store[this.table][index] = patched;
      }
      return { data: pairs.map(([, patched]) => patched), error: null };
    }
    if (mutation?.kind === "delete") {
      const removed = new Set(rows);
      this.store[this.table] = this.store[this.table].filter((row) => !removed.has(row));
      return { data: rows, error: null };
    }

    return { data: rows, error: null };
  }

  then<TResult1 = unknown>(
    resolve: (value: {
      data: Row[] | Row | null;
      error: { code: string; message: string } | null;
    }) => TResult1,
  ) {
    return Promise.resolve(this.execute()).then(resolve);
  }

  maybeSingle() {
    const result = this.execute();
    if (result.error || result.data === null) return Promise.resolve(result);
    const data = Array.isArray(result.data) ? (result.data[0] ?? null) : result.data;
    return Promise.resolve({ data, error: result.error });
  }

  single() {
    return this.maybeSingle();
  }
}

function createClient(
  store: Store,
  userId: string | null,
  failNext?: (ops: string) => Row | null | undefined,
): SupabaseClient {
  return {
    from: (table: TableName) => new QueryBuilder(store, table, failNext),
    rpc: async (name: string) => {
      if (name === "get_public_stats") {
        return {
          data: {
            users: store.profiles.filter((p) => p["onboarding_completed"]).length,
            projects: store.projects.filter((p) => p["status"] !== "completed").length,
          },
          error: null,
        };
      }
      return { data: null, error: { code: "42883", message: `unknown rpc ${name}` } };
    },
    auth: {
      getUser: async () =>
        userId
          ? { data: { user: { id: userId } }, error: null }
          : { data: { user: null }, error: { message: "session missing" } },
    },
  } as unknown as SupabaseClient;
}

function makeProfile(id: string, overrides: Partial<Profile> = {}): Row {
  return {
    id,
    display_name: `User ${id}`,
    bio: "Bio",
    university: "University",
    major: "CS",
    skills: ["React"],
    interests: ["AI"],
    language: "ar",
    profile_role: "collaborator",
    onboarding_completed: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

const baseStore = (): Store => ({
  profiles: [
    makeProfile("owner", { display_name: "Owner", skills: ["React", "Python"] }),
    makeProfile("applicant", { display_name: "Applicant", skills: ["Figma", "React"] }),
    makeProfile("other", { display_name: "Other", skills: ["Rust"], onboarding_completed: false }),
  ],
  projects: [
    {
      id: "proj-1",
      owner_id: "owner",
      title: "Mueen",
      summary: "Learning assistant",
      category: "ai",
      required_skills: ["React", "Python"],
      status: "recruiting",
      max_members: 3,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
  ],
  project_members: [{ project_id: "proj-1", user_id: "owner", role: "owner" }],
  project_applications: [],
  notifications: [],
  project_messages: [],
  project_invites: [],
  reports: [],
  blocks: [],
});

describe("SupabaseProductRepository", () => {
  it("saves normalized profile input and rejects invalid data", async () => {
    const store = baseStore();
    const repo = new SupabaseProductRepository(createClient(store, "owner"));

    const invalid = await repo.saveProfile("owner", {
      display_name: "A",
      bio: "",
      university: "",
      major: "",
      skills: [],
      interests: [],
      language: "ar",
      profile_role: "owner",
      onboarding_completed: true,
    });
    expect(invalid.ok).toBe(false);

    const saved = await repo.saveProfile("owner", {
      display_name: "  Owner  ",
      bio: "Builder",
      university: "Kirkuk",
      major: "AI",
      skills: [" React ", "react", "Python"],
      interests: ["Education"],
      language: "en",
      profile_role: "owner",
      onboarding_completed: true,
    });
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    expect(saved.data.skills).toEqual(["React", "Python"]);
    expect(saved.data.display_name).toBe("Owner");
    expect(saved.data.profile_role).toBe("owner");
  });

  it("reports an outdated schema instead of a generic error when profile_role is missing", async () => {
    const store = baseStore();
    const repo = new SupabaseProductRepository(
      createClient(store, "owner", (ops) =>
        ops.includes("upsert")
          ? ({
              code: "42703",
              message: "column profiles.profile_role does not exist",
            } as Row)
          : undefined,
      ),
    );
    const result = await repo.saveProfile("owner", {
      display_name: "Owner",
      bio: "",
      university: "",
      major: "",
      skills: [],
      interests: [],
      language: "en",
      profile_role: "owner",
      onboarding_completed: true,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("schema_outdated");
  });

  it("builds project context with membership, applications and owner review rights", async () => {
    const store = baseStore();
    const repo = new SupabaseProductRepository(createClient(store, "applicant"));
    const created = await repo.applyToProject("proj-1", "applicant", "I can design");
    expect(created.ok).toBe(true);

    const list = await repo.listProjects("ai");
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.data).toHaveLength(1);
    expect(list.data[0]?.memberCount).toBe(1);
    expect(list.data[0]?.isMember).toBe(false);
    expect(list.data[0]?.hasApplied).toBe(true);
    expect(list.data[0]?.canReview).toBe(false);
    expect(list.data[0]?.ownerName).toBe("Owner");

    const ownerRepo = new SupabaseProductRepository(createClient(store, "owner"));
    const detail = await ownerRepo.getProject("proj-1");
    expect(detail.ok).toBe(true);
    if (detail.ok && detail.data) {
      expect(detail.data.canReview).toBe(true);
      expect(detail.data.applications).toHaveLength(1);
      expect(detail.data.applications?.[0]?.applicant_name).toBe("Applicant");
    }
  });

  it("attaches received applications to owned projects in workspace data", async () => {
    const store = baseStore();
    const applicantRepo = new SupabaseProductRepository(createClient(store, "applicant"));
    const applied = await applicantRepo.applyToProject("proj-1", "applicant", "I can design");
    expect(applied.ok).toBe(true);

    const ownerRepo = new SupabaseProductRepository(createClient(store, "owner"));
    const workspace = await ownerRepo.getWorkspaceData("owner");
    expect(workspace.ok).toBe(true);
    if (!workspace.ok) return;
    expect(workspace.data.applications.received).toHaveLength(1);
    expect(workspace.data.projects[0]?.applications).toHaveLength(1);
    expect(workspace.data.projects[0]?.applications?.[0]?.applicant_name).toBe("Applicant");
  });

  it("normalizes duplicate application and full-project errors", async () => {
    const store = baseStore();
    const duplicate = new SupabaseProductRepository(
      createClient(store, "applicant", (ops) =>
        ops.includes("insert") ? ({ code: "23505", message: "duplicate" } as Row) : undefined,
      ),
    );
    const result = await duplicate.applyToProject("proj-1", "applicant", "");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("validation");

    store.project_applications.push({
      id: "app-1",
      project_id: "proj-1",
      applicant_id: "applicant",
      message: "",
      status: "pending",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    });
    const full = new SupabaseProductRepository(
      createClient(store, "owner", (ops) =>
        ops.includes("update") ? ({ code: "P0001", message: "Project is full" } as Row) : undefined,
      ),
    );
    const response = await full.respondToApplication("app-1", "owner", true);
    expect(response.ok).toBe(false);
    if (!response.ok) expect(response.code).toBe("full");
  });

  it("withdraws own pending applications and prevents owners from leaving", async () => {
    const store = baseStore();
    const applicantRepo = new SupabaseProductRepository(createClient(store, "applicant"));
    const applied = await applicantRepo.applyToProject("proj-1", "applicant", "I can help");
    expect(applied.ok).toBe(true);
    if (!applied.ok) return;

    const withdrawn = await applicantRepo.withdrawApplication(applied.data.id, "applicant");
    expect(withdrawn.ok).toBe(true);
    expect(store.project_applications).toHaveLength(0);

    const ownerRepo = new SupabaseProductRepository(createClient(store, "owner"));
    const ownerLeave = await ownerRepo.leaveProject("proj-1", "owner");
    expect(ownerLeave.ok).toBe(false);
    if (!ownerLeave.ok) expect(ownerLeave.code).toBe("permission_denied");

    store.project_members.push({ project_id: "proj-1", user_id: "applicant", role: "member" });
    const memberLeave = await applicantRepo.leaveProject("proj-1", "applicant");
    expect(memberLeave.ok).toBe(true);
    expect(store.project_members).toHaveLength(1);
  });

  it("recommends completed profiles excluding the requester and aggregates workspace data", async () => {
    const store = baseStore();
    const repo = new SupabaseProductRepository(createClient(store, "owner"));

    const matches = await repo.recommendTeammates("owner");
    expect(matches.ok).toBe(true);
    if (!matches.ok) return;
    expect(matches.data.map((m) => m.profile.id)).toEqual(["applicant"]);
    expect(matches.data[0]?.matchedSkills).toContain("React");

    const workspace = await repo.getWorkspaceData("owner");
    expect(workspace.ok).toBe(true);
    if (workspace.ok) {
      expect(workspace.data.profile?.display_name).toBe("Owner");
      expect(workspace.data.projects).toHaveLength(1);
      expect(workspace.data.applications.sent).toHaveLength(0);
    }
  });

  it("lists, reads and marks notifications", async () => {
    const store = baseStore();
    store.notifications.push(
      {
        id: "n1",
        user_id: "owner",
        type: "application_received",
        project_id: "proj-1",
        application_id: null,
        invite_id: null,
        actor_id: "applicant",
        read: false,
        created_at: "2026-01-02T00:00:00Z",
      },
      {
        id: "n2",
        user_id: "applicant",
        type: "invite_received",
        project_id: "proj-1",
        application_id: null,
        invite_id: null,
        actor_id: "owner",
        read: false,
        created_at: "2026-01-01T00:00:00Z",
      },
    );
    const repo = new SupabaseProductRepository(createClient(store, "owner"));
    const listed = await repo.listNotifications("owner");
    expect(listed.ok).toBe(true);
    if (!listed.ok) return;
    expect(listed.data).toHaveLength(1);
    expect(listed.data[0]?.project_title).toBe("Mueen");
    expect(listed.data[0]?.actor_name).toBe("Applicant");

    const marked = await repo.markNotificationRead("n1", "owner");
    expect(marked.ok).toBe(true);
    expect(store.notifications[0]?.["read"]).toBe(true);

    store.notifications[0]!["read"] = false;
    const all = await repo.markAllNotificationsRead("owner");
    expect(all.ok).toBe(true);
    expect(store.notifications[0]?.["read"]).toBe(true);
  });

  it("sends and lists project messages for members with author names", async () => {
    const store = baseStore();
    const repo = new SupabaseProductRepository(createClient(store, "owner"));
    const invalid = await repo.sendProjectMessage("proj-1", "owner", "   ");
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.code).toBe("validation");

    const sent = await repo.sendProjectMessage("proj-1", "owner", "  Hello team  ");
    expect(sent.ok).toBe(true);
    const list = await repo.listProjectMessages("proj-1");
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.data).toHaveLength(1);
    expect(list.data[0]?.body).toBe("Hello team");
    expect(list.data[0]?.author_name).toBe("Owner");
  });

  it("creates, lists and answers invites with owner names and project titles", async () => {
    const store = baseStore();
    const ownerRepo = new SupabaseProductRepository(createClient(store, "owner"));
    const self = await ownerRepo.createInvite("proj-1", "owner", "owner");
    expect(self.ok).toBe(false);

    const invite = await ownerRepo.createInvite("proj-1", "owner", "applicant");
    expect(invite.ok).toBe(true);
    if (!invite.ok) return;
    expect(invite.data.status).toBe("pending");

    const applicantRepo = new SupabaseProductRepository(createClient(store, "applicant"));
    const invites = await applicantRepo.listInvites("applicant");
    expect(invites.ok).toBe(true);
    if (!invites.ok) return;
    expect(invites.data.received).toHaveLength(1);
    expect(invites.data.received[0]?.project_title).toBe("Mueen");
    expect(invites.data.received[0]?.inviter_name).toBe("Owner");

    const accepted = await applicantRepo.respondToInvite(invite.data.id, "applicant", true);
    expect(accepted.ok).toBe(true);
    if (accepted.ok) expect(accepted.data.status).toBe("accepted");
    const again = await applicantRepo.respondToInvite(invite.data.id, "applicant", false);
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.code).toBe("not_found");
  });

  it("manages project members: titles and removal", async () => {
    const store = baseStore();
    store.project_members.push({
      project_id: "proj-1",
      user_id: "applicant",
      role: "member",
      title: "",
      joined_at: "2026-01-01T00:00:00Z",
    });
    const repo = new SupabaseProductRepository(createClient(store, "owner"));
    const ownerUpdate = await repo.updateMemberTitle("proj-1", "owner", "owner", "Lead");
    expect(ownerUpdate.ok).toBe(false);
    if (!ownerUpdate.ok) expect(ownerUpdate.code).toBe("permission_denied");

    const titled = await repo.updateMemberTitle("proj-1", "owner", "applicant", "Designer");
    expect(titled.ok).toBe(true);
    expect(store.project_members.find((m) => m["user_id"] === "applicant")?.["title"]).toBe(
      "Designer",
    );
    const removed = await repo.removeProjectMember("proj-1", "owner", "applicant");
    expect(removed.ok).toBe(true);
    expect(store.project_members).toHaveLength(1);
    const missing = await repo.removeProjectMember("proj-1", "owner", "applicant");
    expect(missing.ok).toBe(false);
  });

  it("blocks users, hides their projects and recommendations, and supports unblocking", async () => {
    const store = baseStore();
    store.projects.push({
      id: "proj-2",
      owner_id: "applicant",
      title: "Other project",
      summary: "Another real project summary",
      category: "green",
      required_skills: ["Figma"],
      status: "recruiting",
      max_members: 4,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    });
    const ownerRepo = new SupabaseProductRepository(createClient(store, "owner"));
    const selfBlock = await ownerRepo.blockUser("owner", "owner");
    expect(selfBlock.ok).toBe(false);
    const blocked = await ownerRepo.blockUser("owner", "applicant");
    expect(blocked.ok).toBe(true);
    const ids = await ownerRepo.listBlockedIds("owner");
    expect(ids.ok && ids.data).toEqual(["applicant"]);

    const matches = await ownerRepo.recommendTeammates("owner");
    expect(matches.ok && matches.data).toHaveLength(0);
    const workspace = await ownerRepo.getWorkspaceData("owner");
    expect(workspace.ok).toBe(true);
    if (!workspace.ok) return;
    expect(workspace.data.blockedIds).toEqual(["applicant"]);
    expect(workspace.data.projects.some((p) => p.project.id === "proj-2")).toBe(false);

    const unblocked = await ownerRepo.unblockUser("owner", "applicant");
    expect(unblocked.ok).toBe(true);
    const after = await ownerRepo.listBlockedIds("owner");
    expect(after.ok && after.data).toEqual([]);
  });

  it("validates and stores reports and returns public stats from RPC", async () => {
    const store = baseStore();
    const repo = new SupabaseProductRepository(createClient(store, "applicant"));
    const invalid = await repo.createReport("applicant", {
      target_type: "project",
      target_id: "proj-1",
      reason: " ",
      details: "",
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.code).toBe("validation");

    const created = await repo.createReport("applicant", {
      target_type: "project",
      target_id: "proj-1",
      reason: "Spam",
      details: "Repeated posting",
    });
    expect(created.ok).toBe(true);
    expect(store.reports).toHaveLength(1);

    const stats = await repo.getPublicStats();
    expect(stats.ok).toBe(true);
    if (!stats.ok) return;
    expect(stats.data.users).toBe(2);
    expect(stats.data.projects).toBe(1);
  });
});
