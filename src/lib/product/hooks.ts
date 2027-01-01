import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { getSupabase } from "@/lib/supabase";
import { getProductRepository, productNotConfigured } from "./repository";
import type {
  DataResult,
  NotificationRecord,
  Profile,
  ProfileInput,
  ProjectInput,
  ProjectInvite,
  ProjectMessage,
  ProjectPatch,
  ProjectRecord,
  ProjectWithContext,
  PublicStats,
  ReportInput,
  WorkspaceData,
} from "./types";

export function useProductSession() {
  const { configured, status, user, signOut } = useAuth();
  return {
    configured,
    status,
    signOut,
    userId: status === "authenticated" ? (user?.id ?? null) : null,
    ready: configured && status === "authenticated" && Boolean(user),
  };
}

export function workspaceKey(userId: string) {
  return ["workspace", userId] as const;
}

/** Live published projects for the public landing page (no demo fallback). */
export function usePublicProjects() {
  return useQuery<DataResult<ProjectWithContext[]>>({
    queryKey: ["public-projects"],
    queryFn: async () => {
      const repo = await getProductRepository();
      return repo ? repo.listProjects("all") : productNotConfigured;
    },
  });
}

export function usePublicProject(id: string | undefined) {
  return useQuery<DataResult<ProjectWithContext>>({
    queryKey: ["public-project", id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return { ok: false, code: "not_found" } as DataResult<ProjectWithContext>;
      const repo = await getProductRepository();
      return repo ? repo.getProject(id) : productNotConfigured;
    },
  });
}

export function useWorkspaceData() {
  const { ready, userId } = useProductSession();
  return useQuery<DataResult<WorkspaceData>>({
    queryKey: userId ? workspaceKey(userId) : ["workspace", "anonymous"],
    enabled: ready,
    queryFn: async () => {
      if (!userId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo ? repo.getWorkspaceData(userId) : productNotConfigured;
    },
  });
}

function useWorkspaceMutation<TInput, TOutput>(
  action: (
    repo: NonNullable<Awaited<ReturnType<typeof getProductRepository>>>,
    userId: string,
    input: TInput,
  ) => Promise<DataResult<TOutput>>,
) {
  const { userId } = useProductSession();
  const queryClient = useQueryClient();
  return useMutation<DataResult<TOutput>, Error, TInput>({
    mutationFn: async (input) => {
      if (!userId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo ? action(repo, userId, input) : productNotConfigured;
    },
    onSuccess: () => {
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: workspaceKey(userId) });
        void queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
      }
      void queryClient.invalidateQueries({ queryKey: ["public-projects"] });
      void queryClient.invalidateQueries({ queryKey: ["public-stats"] });
    },
  });
}

export function useSaveProfile() {
  return useWorkspaceMutation<ProfileInput, Profile>((repo, userId, input) =>
    repo.saveProfile(userId, input),
  );
}

export function useCreateProject() {
  return useWorkspaceMutation<ProjectInput, ProjectRecord>((repo, userId, input) =>
    repo.createProject(userId, input),
  );
}

export function useApplyToProject() {
  return useWorkspaceMutation<{ projectId: string; message: string }, unknown>(
    (repo, userId, input) => repo.applyToProject(input.projectId, userId, input.message),
  );
}

export function useRespondToApplication() {
  return useWorkspaceMutation<{ applicationId: string; accept: boolean }, unknown>(
    (repo, ownerId, input) => repo.respondToApplication(input.applicationId, ownerId, input.accept),
  );
}

export function useUpdateProject() {
  return useWorkspaceMutation<{ projectId: string; patch: ProjectPatch }, ProjectRecord>(
    (repo, userId, input) => repo.updateProject(input.projectId, userId, input.patch),
  );
}

export function useDeleteProject() {
  return useWorkspaceMutation<string, null>((repo, userId, projectId) =>
    repo.deleteProject(projectId, userId),
  );
}

export function useWithdrawApplication() {
  return useWorkspaceMutation<string, null>((repo, userId, applicationId) =>
    repo.withdrawApplication(applicationId, userId),
  );
}

export function useLeaveProject() {
  return useWorkspaceMutation<string, null>((repo, userId, projectId) =>
    repo.leaveProject(projectId, userId),
  );
}

export function useCreateInvite() {
  return useWorkspaceMutation<{ projectId: string; inviteeId: string }, ProjectInvite>(
    (repo, userId, input) => repo.createInvite(input.projectId, userId, input.inviteeId),
  );
}

export function useRespondToInvite() {
  return useWorkspaceMutation<{ inviteId: string; accept: boolean }, ProjectInvite>(
    (repo, userId, input) => repo.respondToInvite(input.inviteId, userId, input.accept),
  );
}

export function useRemoveMember() {
  return useWorkspaceMutation<{ projectId: string; memberId: string }, null>(
    (repo, userId, input) => repo.removeProjectMember(input.projectId, userId, input.memberId),
  );
}

export function useUpdateMemberTitle() {
  return useWorkspaceMutation<{ projectId: string; memberId: string; title: string }, null>(
    (repo, userId, input) =>
      repo.updateMemberTitle(input.projectId, userId, input.memberId, input.title),
  );
}

export function useProjectMessages(projectId: string | null, enabled = true) {
  return useQuery<DataResult<ProjectMessage[]>>({
    queryKey: ["project-messages", projectId],
    enabled: Boolean(projectId) && enabled,
    queryFn: async () => {
      if (!projectId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo ? repo.listProjectMessages(projectId) : productNotConfigured;
    },
  });
}

export function useSendProjectMessage() {
  const { userId } = useProductSession();
  const queryClient = useQueryClient();
  return useMutation<DataResult<ProjectMessage>, Error, { projectId: string; body: string }>({
    mutationFn: async (input) => {
      if (!userId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo
        ? repo.sendProjectMessage(input.projectId, userId, input.body)
        : productNotConfigured;
    },
    onSuccess: (result, input) => {
      if (result.ok) {
        void queryClient.invalidateQueries({ queryKey: ["project-messages", input.projectId] });
      }
    },
  });
}

export function notificationsKey(userId: string) {
  return ["notifications", userId] as const;
}

export function useNotifications() {
  const { ready, userId } = useProductSession();
  return useQuery<DataResult<NotificationRecord[]>>({
    queryKey: userId ? notificationsKey(userId) : ["notifications", "anonymous"],
    enabled: ready,
    queryFn: async () => {
      if (!userId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo ? repo.listNotifications(userId) : productNotConfigured;
    },
    refetchInterval: 30_000,
  });
}

export function useMarkNotificationRead() {
  const { userId } = useProductSession();
  const queryClient = useQueryClient();
  return useMutation<DataResult<null>, Error, string>({
    mutationFn: async (id) => {
      if (!userId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo ? repo.markNotificationRead(id, userId) : productNotConfigured;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: notificationsKey(userId) });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const { userId } = useProductSession();
  const queryClient = useQueryClient();
  return useMutation<DataResult<null>, Error, void>({
    mutationFn: async () => {
      if (!userId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo ? repo.markAllNotificationsRead(userId) : productNotConfigured;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: notificationsKey(userId) });
    },
  });
}

export function useReportTarget() {
  const { userId } = useProductSession();
  return useMutation<DataResult<null>, Error, ReportInput>({
    mutationFn: async (input) => {
      if (!userId) return productNotConfigured;
      const repo = await getProductRepository();
      return repo ? repo.createReport(userId, input) : productNotConfigured;
    },
  });
}

export function useBlockUser() {
  return useWorkspaceMutation<{ blockedId: string }, null>((repo, userId, input) =>
    repo.blockUser(userId, input.blockedId),
  );
}

export function useUnblockUser() {
  return useWorkspaceMutation<{ blockedId: string }, null>((repo, userId, input) =>
    repo.unblockUser(userId, input.blockedId),
  );
}

export function usePublicStats() {
  return useQuery<DataResult<PublicStats>>({
    queryKey: ["public-stats"],
    queryFn: async () => {
      const repo = await getProductRepository();
      return repo ? repo.getPublicStats() : productNotConfigured;
    },
    staleTime: 60_000,
  });
}

/**
 * Subscribe to realtime changes for the signed-in user and (optionally) one
 * project chat, invalidating React Query caches so UI updates live.
 */
export function useRealtimeRefresh(projectId?: string | null) {
  const { ready, userId } = useProductSession();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!ready || !userId) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void getSupabase().then((client) => {
      if (!client || cancelled) return;
      const channel = client
        .channel(`workspace-live-${userId}-${projectId ?? "all"}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
          () => {
            void queryClient.invalidateQueries({ queryKey: notificationsKey(userId) });
          },
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "project_invites",
            filter: `invitee_id=eq.${userId}`,
          },
          () => {
            void queryClient.invalidateQueries({ queryKey: workspaceKey(userId) });
          },
        )
        .on("postgres_changes", { event: "*", schema: "public", table: "projects" }, () => {
          void queryClient.invalidateQueries({ queryKey: workspaceKey(userId) });
          void queryClient.invalidateQueries({ queryKey: ["public-projects"] });
          void queryClient.invalidateQueries({ queryKey: ["public-stats"] });
        });
      if (projectId) {
        channel.on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "project_messages",
            filter: `project_id=eq.${projectId}`,
          },
          () => {
            void queryClient.invalidateQueries({ queryKey: ["project-messages", projectId] });
          },
        );
      }
      channel.subscribe();
      cleanup = () => {
        void client.removeChannel(channel);
      };
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [ready, userId, projectId, queryClient]);
}
