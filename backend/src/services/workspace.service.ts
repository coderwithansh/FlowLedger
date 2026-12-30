
import { db } from "../prisma/db";
import { logActivity } from "./activity.service";

export class WorkspaceError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "WorkspaceError";
  }
}

function createSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function generateUniqueSlug(name: string, customSlug?: string) {
  const baseSlug = customSlug || createSlug(name);

  let slug = baseSlug;
  let counter = 1;

  while (await db.orm.public.Workspace.where({ slug }).first()) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

async function getMembership(userId: string, workspaceId: string) {
  const membership = await db.orm.public.WorkspaceMember
    .where({ userId, workspaceId })
    .first();

  if (!membership) {
    throw new WorkspaceError(
      "Workspace not found or you do not have access.",
      404
    );
  }

  return membership;
}

function requireMemberManagementPermission(role: string) {
  if (!["OWNER", "ADMIN"].includes(role)) {
    throw new WorkspaceError(
      "You do not have permission to manage workspace members.",
      403
    );
  }
}

export async function createWorkspace(
  userId: string,
  data: {
    name: string;
    slug?: string;
  }
) {
  const slug = await generateUniqueSlug(data.name, data.slug);

  const workspace = await db.orm.public.Workspace.create({
    name: data.name,
    slug,
    ownerId: userId,
  });

  await db.orm.public.WorkspaceMember.create({
    userId,
    workspaceId: workspace.id,
    role: "OWNER",
  });

  return {
    ...workspace,
    role: "OWNER",
  };
}

export async function getMyWorkspaces(userId: string) {
  const memberships = await db.orm.public.WorkspaceMember
    .where({ userId })
    .all();

  const workspaces = await Promise.all(
    memberships.map(async (membership) => {
      const workspace = await db.orm.public.Workspace
        .where({ id: membership.workspaceId })
        .first();

      if (!workspace) return null;

      return {
        ...workspace,
        role: membership.role,
        joinedAt: membership.joinedAt,
      };
    })
  );

  return workspaces.filter(Boolean);
}

export async function getWorkspaceById(
  userId: string,
  workspaceId: string
) {
  const membership = await getMembership(userId, workspaceId);

  const workspace = await db.orm.public.Workspace
    .where({ id: workspaceId })
    .first();

  if (!workspace) {
    throw new WorkspaceError("Workspace not found.", 404);
  }

  return {
    ...workspace,
    role: membership.role,
    joinedAt: membership.joinedAt,
  };
}

// 1. List all workspace members
export async function getWorkspaceMembers(
  userId: string,
  workspaceId: string
) {
  await getMembership(userId, workspaceId);

  const memberships = await db.orm.public.WorkspaceMember
    .where({ workspaceId })
    .all();

  const members = await Promise.all(
    memberships.map(async (membership) => {
      const user = await db.orm.public.User
        .where({ id: membership.userId })
        .first();

      if (!user) return null;

      return {
        id: membership.id,
        userId: membership.userId,
        workspaceId: membership.workspaceId,
        role: membership.role,
        joinedAt: membership.joinedAt,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        },
      };
    })
  );

  return members.filter(Boolean);
}

// 2. Add an existing registered user
export async function addWorkspaceMember(
  actorId: string,
  workspaceId: string,
  data: {
    email: string;
    role: "ADMIN" | "MANAGER" | "MEMBER";
  }
) {
  const actorMembership = await getMembership(actorId, workspaceId);

  requireMemberManagementPermission(actorMembership.role);

  if (actorMembership.role === "ADMIN" && data.role === "ADMIN") {
    throw new WorkspaceError(
      "Only the workspace Owner can assign the ADMIN role.",
      403
    );
  }

  const user = await db.orm.public.User
    .where({ email: data.email })
    .first();

  if (!user) {
    throw new WorkspaceError(
      "No registered user found with this email.",
      404
    );
  }

  const existingMembership = await db.orm.public.WorkspaceMember
    .where({
      userId: user.id,
      workspaceId,
    })
    .first();

  if (existingMembership) {
    throw new WorkspaceError(
      "This user is already a workspace member.",
      409
    );
  }

  const member = await db.orm.public.WorkspaceMember.create({
    userId: user.id,
    workspaceId,
    role: data.role,
  });

  await logActivity({
    action: "MEMBER_ADDED",
    entityType: "WORKSPACE_MEMBER",
    entityId: member.id,
    description: `Added ${user.name} (${user.email}) as ${data.role}`,
    actorId,
    workspaceId,
  });

  return {
    ...member,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    },
  };
}

// 3. Update a workspace member's role
export async function updateWorkspaceMemberRole(
  actorId: string,
  workspaceId: string,
  memberId: string,
  data: {
    role: "ADMIN" | "MANAGER" | "MEMBER";
  }
) {
  const actorMembership = await getMembership(actorId, workspaceId);

  requireMemberManagementPermission(actorMembership.role);

  const targetMembership = await db.orm.public.WorkspaceMember
    .where({
      id: memberId,
      workspaceId,
    })
    .first();

  if (!targetMembership) {
    throw new WorkspaceError("Workspace member not found.", 404);
  }

  if (targetMembership.role === "OWNER") {
    throw new WorkspaceError(
      "The workspace Owner's role cannot be changed.",
      403
    );
  }

  if (actorMembership.role === "ADMIN" && data.role === "ADMIN") {
    throw new WorkspaceError(
      "Only the workspace Owner can assign the ADMIN role.",
      403
    );
  }

  const updatedMember = await db.orm.public.WorkspaceMember
    .where({ id: memberId })
    .updateFirst({
      role: data.role,
    });

  if (!updatedMember) {
    throw new WorkspaceError("Workspace member not found.", 404);
  }

  const targetUser = await db.orm.public.User
    .where({ id: targetMembership.userId })
    .first();

  await logActivity({
    action: "MEMBER_ROLE_UPDATED",
    entityType: "WORKSPACE_MEMBER",
    entityId: memberId,
    description: `Updated ${targetUser?.name ?? "member"} role from ${targetMembership.role} to ${data.role}`,
    actorId,
    workspaceId,
  });

  return updatedMember;
}

// 4. Remove a member from the workspace
export async function removeWorkspaceMember(
  actorId: string,
  workspaceId: string,
  memberId: string
) {
  const actorMembership = await getMembership(actorId, workspaceId);

  requireMemberManagementPermission(actorMembership.role);

  const targetMembership = await db.orm.public.WorkspaceMember
    .where({
      id: memberId,
      workspaceId,
    })
    .first();

  if (!targetMembership) {
    throw new WorkspaceError("Workspace member not found.", 404);
  }

  if (targetMembership.role === "OWNER") {
    throw new WorkspaceError(
      "The workspace Owner cannot be removed.",
      403
    );
  }

  const targetUser = await db.orm.public.User
    .where({ id: targetMembership.userId })
    .first();

  await db.orm.public.WorkspaceMember
    .where({ id: memberId })
    .deleteFirst();

  await logActivity({
    action: "MEMBER_REMOVED",
    entityType: "WORKSPACE_MEMBER",
    entityId: memberId,
    description: `Removed ${targetUser?.name ?? "member"} from the workspace`,
    actorId,
    workspaceId,
  });

  return {
    id: memberId,
    message: "Workspace member removed successfully.",
  };
}

