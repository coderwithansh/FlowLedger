
export type WorkspaceRole =
  | "OWNER"
  | "ADMIN"
  | "MANAGER"
  | "MEMBER";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  role: WorkspaceRole;
  joinedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
  joinedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
  };
}

export interface AvailableWorkspaceUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  createdAt: string;
}

export interface AvailableWorkspaceUsersResponse {
  success: boolean;
  message: string;
  data: {
    users: AvailableWorkspaceUser[];
  };
}

export interface CreateWorkspaceRequest {
  name: string;
}

export interface UpdateWorkspaceRequest {
  name: string;
}

export interface AddWorkspaceMemberRequest {
  email: string;
  role: WorkspaceRole;
}

export interface UpdateWorkspaceMemberRequest {
  role: WorkspaceRole;
}

export interface WorkspaceResponse {
  success: boolean;
  message: string;
  data: {
    workspace: Workspace;
  };
}

export interface WorkspacesResponse {
  success: boolean;
  message: string;
  data: {
    workspaces: Workspace[];
  };
}

export interface WorkspaceMembersResponse {
  success: boolean;
  message: string;
  data: {
    members: WorkspaceMember[];
  };
}
