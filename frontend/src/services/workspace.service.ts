
import api from "@/lib/axios";

import type {
  Workspace,
  WorkspaceMember,
  AvailableWorkspaceUser,
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  AddWorkspaceMemberRequest,
  UpdateWorkspaceMemberRequest,
  WorkspaceResponse,
  WorkspacesResponse,
  WorkspaceMembersResponse,
  AvailableWorkspaceUsersResponse,
} from "@/types/workspace.types";

const workspaceService = {
  // Get all workspaces for the logged-in user.
  async getWorkspaces(): Promise<Workspace[]> {
    const response = await api.get<WorkspacesResponse>("/workspaces");
    return response.data.data.workspaces;
  },

  // Get one workspace.
  async getWorkspaceById(id: string): Promise<Workspace> {
    const response = await api.get<WorkspaceResponse>(`/workspaces/${id}`);
    return response.data.data.workspace;
  },

  // Create a workspace.
  async createWorkspace(data: CreateWorkspaceRequest): Promise<Workspace> {
    const response = await api.post<WorkspaceResponse>("/workspaces", data);
    return response.data.data.workspace;
  },

  // Update a workspace.
  async updateWorkspace(
    id: string,
    data: UpdateWorkspaceRequest
  ): Promise<Workspace> {
    const response = await api.patch<WorkspaceResponse>(
      `/workspaces/${id}`,
      data
    );
    return response.data.data.workspace;
  },

  // Delete a workspace.
  async deleteWorkspace(id: string): Promise<void> {
    await api.delete(`/workspaces/${id}`);
  },

  // Get workspace members.
  async getWorkspaceMembers(
    workspaceId: string
  ): Promise<WorkspaceMember[]> {
    const response = await api.get<WorkspaceMembersResponse>(
      `/workspaces/${workspaceId}/members`
    );
    return response.data.data.members;
  },

  // Search registered users who are not already workspace members.
  async getAvailableWorkspaceUsers(
    workspaceId: string,
    search = ""
  ): Promise<AvailableWorkspaceUser[]> {
    const response = await api.get<AvailableWorkspaceUsersResponse>(
      `/workspaces/${workspaceId}/available-users`,
      {
        params: { search },
      }
    );

    return response.data.data.users;
  },

  // Add a member to a workspace.
  async addWorkspaceMember(
    workspaceId: string,
    data: AddWorkspaceMemberRequest
  ): Promise<WorkspaceMember> {
    const response = await api.post<{
      success: boolean;
      message: string;
      data: { member: WorkspaceMember };
    }>(`/workspaces/${workspaceId}/members`, data);

    return response.data.data.member;
  },

  // Update a workspace member's role.
  async updateWorkspaceMember(
    workspaceId: string,
    memberId: string,
    data: UpdateWorkspaceMemberRequest
  ): Promise<WorkspaceMember> {
    const response = await api.patch<{
      success: boolean;
      message: string;
      data: { member: WorkspaceMember };
    }>(
      `/workspaces/${workspaceId}/members/${memberId}`,
      data
    );

    return response.data.data.member;
  },

  // Remove a workspace member.
  async removeWorkspaceMember(
    workspaceId: string,
    memberId: string
  ): Promise<void> {
    await api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
  },
};

export default workspaceService;
