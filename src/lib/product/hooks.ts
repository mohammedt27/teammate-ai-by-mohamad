import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { getProductRepository, productNotConfigured } from "./repository";
import type {
  DataResult,
  Profile,
  ProfileInput,
  ProjectInput,
  ProjectPatch,
  ProjectRecord,
  ProjectWithContext,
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
      if (userId) void queryClient.invalidateQueries({ queryKey: workspaceKey(userId) });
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
