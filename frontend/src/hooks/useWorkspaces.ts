"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import workspaceService from "@/services/workspace.service";
import { useWorkspaceStore } from "@/store/workspace.store";

import type {
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  AddWorkspaceMemberRequest,
  UpdateWorkspaceMemberRequest,
} from "@/types/workspace.types";

export function useWorkspaces() {
  return useQuery({
    queryKey: ["workspaces"],
    queryFn: workspaceService.getWorkspaces,
  });
}

export function useWorkspace(id: string) {
  return useQuery({
    queryKey: ["workspace", id],
    queryFn: () => workspaceService.getWorkspaceById(id),
    enabled: Boolean(id),
  });
}

export function useWorkspaceMembers(workspaceId: string) {
  return useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => workspaceService.getWorkspaceMembers(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useAvailableWorkspaceUsers(
  workspaceId: string,
  search: string
) {
  return useQuery({
    queryKey: ["available-workspace-users", workspaceId, search],
    queryFn: () =>
      workspaceService.getAvailableWorkspaceUsers(workspaceId, search),
    enabled: Boolean(workspaceId),
    staleTime: 10_000,
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();

  const setSelectedWorkspace = useWorkspaceStore(
    (state) => state.setSelectedWorkspace
  );

  return useMutation({
    mutationFn: (data: CreateWorkspaceRequest) =>
      workspaceService.createWorkspace(data),

    onSuccess: async (workspace) => {
      queryClient.setQueryData(
        ["workspaces"],
        (old: import("@/types/workspace.types").Workspace[] | undefined) => [
          ...(old ?? []).filter((item) => item.id !== workspace.id),
          workspace,
        ]
      );

      setSelectedWorkspace(workspace);

      await queryClient.invalidateQueries({
        queryKey: ["workspaces"],
      });
    },
  });
}

export function useUpdateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateWorkspaceRequest;
    }) => workspaceService.updateWorkspace(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({
        queryKey: ["workspace", variables.id],
      });
    },
  });
}

export function useDeleteWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workspaceService.deleteWorkspace,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    },
  });
}

export function useAddWorkspaceMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      data,
    }: {
      workspaceId: string;
      data: AddWorkspaceMemberRequest;
    }) => workspaceService.addWorkspaceMember(workspaceId, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workspace-members", variables.workspaceId],
      });
      queryClient.invalidateQueries({
        queryKey: ["available-workspace-users", variables.workspaceId],
      });
    },
  });
}

export function useUpdateWorkspaceMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      memberId,
      data,
    }: {
      workspaceId: string;
      memberId: string;
      data: UpdateWorkspaceMemberRequest;
    }) =>
      workspaceService.updateWorkspaceMember(
        workspaceId,
        memberId,
        data
      ),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workspace-members", variables.workspaceId],
      });
    },
  });
}

export function useRemoveWorkspaceMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      memberId,
    }: {
      workspaceId: string;
      memberId: string;
    }) =>
      workspaceService.removeWorkspaceMember(
        workspaceId,
        memberId
      ),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["workspace-members", variables.workspaceId],
      });
    },
  });
}