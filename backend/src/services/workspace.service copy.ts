
import { db } from "../prisma/db";
import { logActivity } from "./activity.service";
import { createNotification } from "./notification.service";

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

  // Create notification for the newly added member
  try {
    const actor = await db.orm.public.User
      .where({ id: actorId })
      .first();

    const workspace = await db.orm.public.Workspace
      .where({ id: workspaceId })
      .first();

    await createNotification({
      recipientId: user.id,
      actorId,
      workspaceId,
      title: "Added to workspace",
      message: `${actor?.name ?? "A workspace member"} added you to the workspace "${workspace?.name ?? "Workspace"}" as ${data.role}.`,
      type: "WORKSPACE_MEMBER_ADDED",
      entityType: "WORKSPACE",
      entityId: workspaceId,
    });
  } catch (error) {
    console.error("Workspace member notification error:", error);
  }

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

  // Notify the member about their role change
  if (targetMembership.role !== data.role) {
    try {
      const actor = await db.orm.public.User
        .where({ id: actorId })
        .first();

      const workspace = await db.orm.public.Workspace
        .where({ id: workspaceId })
        .first();

      await createNotification({
        recipientId: targetMembership.userId,
        actorId,
        workspaceId,
        title: "Workspace role updated",
        message: `${actor?.name ?? "A workspace member"} changed your role in "${workspace?.name ?? "Workspace"}" from ${targetMembership.role} to ${data.role}.`,
        type: "WORKSPACE_ROLE_UPDATED",
        entityType: "WORKSPACE",
        entityId: workspaceId,
      });
    } catch (error) {
      console.error("Workspace role notification error:", error);
    }
  }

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

  const workspace = await db.orm.public.Workspace
    .where({ id: workspaceId })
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

  // Notify the removed member
  try {
    if (targetUser) {
      const actor = await db.orm.public.User
        .where({ id: actorId })
        .first();

      await createNotification({
        recipientId: targetUser.id,
        actorId,
        workspaceId,
        title: "Removed from workspace",
        message: `${actor?.name ?? "A workspace member"} removed you from the workspace "${workspace?.name ?? "Workspace"}".`,
        type: "WORKSPACE_MEMBER_REMOVED",
        entityType: "WORKSPACE",
        entityId: workspaceId,
      });
    }
  } catch (error) {
    console.error("Workspace member removal notification error:", error);
  }

  return {
    id: memberId,
    message: "Workspace member removed successfully.",
  };
}


// 5. Update workspace (OWNER only)
export async function updateWorkspace(
  userId: string,
  workspaceId: string,
  data: {
    name: string;
  }
) {
  const membership = await getMembership(userId, workspaceId);

  if (membership.role !== "OWNER") {
    throw new WorkspaceError(
      "Only the workspace Owner can update workspace details.",
      403
    );
  }

  const updatedWorkspace = await db.orm.public.Workspace
    .where({ id: workspaceId })
    .updateFirst({
      name: data.name,
    });

  if (!updatedWorkspace) {
    throw new WorkspaceError("Workspace not found.", 404);
  }

  await logActivity({
    action: "WORKSPACE_UPDATED",
    entityType: "WORKSPACE",
    entityId: workspaceId,
    description: `Updated workspace name to "${data.name}"`,
    actorId: userId,
    workspaceId,
  });

  return updatedWorkspace;
}

// 6. Delete workspace (OWNER only)
export async function deleteWorkspace(
  userId: string,
  workspaceId: string
) {
  const membership = await getMembership(userId, workspaceId);

  if (membership.role !== "OWNER") {
    throw new WorkspaceError(
      "Only the workspace Owner can delete this workspace.",
      403
    );
  }

  const projects = await db.orm.public.Project
    .where({ workspaceId })
    .all();

  // Delete comments, tasks and projects
  for (const project of projects) {
    const tasks = await db.orm.public.Task
      .where({ projectId: project.id })
      .all();

    for (const task of tasks) {
      const comments = await db.orm.public.Comment
        .where({ taskId: task.id })
        .all();

      for (const comment of comments) {
        await db.orm.public.Comment
          .where({ id: comment.id })
          .deleteFirst();
      }

      await db.orm.public.Task
        .where({ id: task.id })
        .deleteFirst();
    }

    await db.orm.public.Project
      .where({ id: project.id })
      .deleteFirst();
  }

  // Delete workspace members
  const members = await db.orm.public.WorkspaceMember
    .where({ workspaceId })
    .all();

  for (const member of members) {
    await db.orm.public.WorkspaceMember
      .where({ id: member.id })
      .deleteFirst();
  }

  // Delete workspace activity logs
  const activities = await db.orm.public.ActivityLog
    .where({ workspaceId })
    .all();

  for (const activity of activities) {
    await db.orm.public.ActivityLog
      .where({ id: activity.id })
      .deleteFirst();
  }

  // Finally delete workspace
  await db.orm.public.Workspace
    .where({ id: workspaceId })
    .deleteFirst();

  return {
    id: workspaceId,
    message: "Workspace deleted successfully.",
  };
}


// Search registered users who are not yet workspace members.
export async function getAvailableWorkspaceUsers(
  actorId: string,
  workspaceId: string,
  search = ""
) {
  const actorMembership = await getMembership(
    actorId,
    workspaceId
  );

  requireMemberManagementPermission(actorMembership.role);

  const normalizedSearch = search.trim().toLowerCase();

  const [users, memberships] = await Promise.all([
    db.orm.public.User.all(),
    db.orm.public.WorkspaceMember
      .where({ workspaceId })
      .all(),
  ]);

  const existingMemberIds = new Set(
    memberships.map((membership) => membership.userId)
  );

  return users
    .filter((user) => {
      if (existingMemberIds.has(user.id)) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      return (
        user.name.toLowerCase().includes(normalizedSearch) ||
        user.email.toLowerCase().includes(normalizedSearch)
      );
    })
    .slice(0, 20)
    .map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt,
    }));
}
