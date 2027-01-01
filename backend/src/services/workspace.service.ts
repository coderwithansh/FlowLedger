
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

// 1. CREATE WORKSPACE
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

// 2. GET MY WORKSPACES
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

// 3. GET WORKSPACE BY ID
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

// 4. GET WORKSPACE MEMBERS WITH MANAGER DETAILS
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

      const managerMembership = membership.managerId
        ? memberships.find(
            (item) => item.id === membership.managerId
          )
        : null;

      let manager = null;

      if (managerMembership) {
        const managerUser = await db.orm.public.User
          .where({ id: managerMembership.userId })
          .first();

        if (managerUser) {
          manager = {
            id: managerMembership.id,
            userId: managerMembership.userId,
            role: managerMembership.role,
            name: managerUser.name,
            email: managerUser.email,
            avatar: managerUser.avatar,
          };
        }
      }

      return {
        id: membership.id,
        userId: membership.userId,
        workspaceId: membership.workspaceId,
        role: membership.role,
        managerId: membership.managerId,
        manager,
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

// 5. ADD WORKSPACE MEMBER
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

  if (data.role === "ADMIN" && actorMembership.role !== "OWNER") {
    throw new WorkspaceError(
      "Only the workspace Owner can assign the ADMIN role.",
      403
    );
  }

  if (data.role === "ADMIN") {
    const existingAdmin = await db.orm.public.WorkspaceMember
      .where({
        workspaceId,
        role: "ADMIN",
      })
      .first();

    if (existingAdmin) {
      throw new WorkspaceError(
        "This workspace already has an ADMIN. Demote the existing ADMIN first.",
        409
      );
    }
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

// 6. UPDATE WORKSPACE MEMBER ROLE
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

  if (targetMembership.userId === actorId) {
    throw new WorkspaceError(
      "You cannot change your own workspace role.",
      403
    );
  }

  if (
    actorMembership.role === "ADMIN" &&
    targetMembership.role === "ADMIN"
  ) {
    throw new WorkspaceError(
      "ADMIN cannot change another ADMIN's role.",
      403
    );
  }

  if (data.role === "ADMIN" && actorMembership.role !== "OWNER") {
    throw new WorkspaceError(
      "Only the workspace Owner can assign the ADMIN role.",
      403
    );
  }

  if (data.role === "ADMIN" && targetMembership.role !== "ADMIN") {
    const existingAdmin = await db.orm.public.WorkspaceMember
      .where({
        workspaceId,
        role: "ADMIN",
      })
      .first();

    if (existingAdmin) {
      throw new WorkspaceError(
        "This workspace already has an ADMIN. Demote the existing ADMIN first.",
        409
      );
    }
  }

  if (
    targetMembership.role === "MANAGER" &&
    data.role !== "MANAGER"
  ) {
    const directReports = await db.orm.public.WorkspaceMember
      .where({
        workspaceId,
        managerId: memberId,
      })
      .all();

    if (directReports.length > 0) {
      throw new WorkspaceError(
        "This manager has direct reports. Reassign those members before changing the manager's role.",
        409
      );
    }
  }

  const updatedMember = await db.orm.public.WorkspaceMember
    .where({ id: memberId })
    .updateFirst({
      role: data.role,
      managerId: data.role === "MEMBER"
        ? targetMembership.managerId
        : null,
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

// 7. ASSIGN, CHANGE OR REMOVE A MEMBER'S MANAGER
export async function assignWorkspaceMemberManager(
  actorId: string,
  workspaceId: string,
  memberId: string,
  data: {
    managerId: string | null;
  }
) {
  const actorMembership = await getMembership(
    actorId,
    workspaceId
  );

  requireMemberManagementPermission(actorMembership.role);

  const targetMembership = await db.orm.public.WorkspaceMember
    .where({
      id: memberId,
      workspaceId,
    })
    .first();

  if (!targetMembership) {
    throw new WorkspaceError(
      "Workspace member not found.",
      404
    );
  }

  if (targetMembership.role !== "MEMBER") {
    throw new WorkspaceError(
      "A reporting manager can only be assigned to a MEMBER.",
      400
    );
  }

  // Prevent duplicate manager assignment or duplicate unassignment.
  if (targetMembership.managerId === data.managerId) {
    throw new WorkspaceError(
      "This reporting manager is already assigned.",
      409
    );
  }

  let managerMembership = null;

  if (data.managerId !== null) {
    if (data.managerId === memberId) {
      throw new WorkspaceError(
        "A member cannot be their own manager.",
        400
      );
    }

    managerMembership = await db.orm.public.WorkspaceMember
      .where({
        id: data.managerId,
        workspaceId,
        role: "MANAGER",
      })
      .first();

    if (!managerMembership) {
      throw new WorkspaceError(
        "Selected manager does not exist or is not a MANAGER in this workspace.",
        404
      );
    }

    if (managerMembership.userId === targetMembership.userId) {
      throw new WorkspaceError(
        "A member cannot be their own manager.",
        400
      );
    }
  }

  const updatedMember = await db.orm.public.WorkspaceMember
    .where({ id: memberId })
    .updateFirst({
      managerId: data.managerId,
    });

  if (!updatedMember) {
    throw new WorkspaceError(
      "Workspace member not found.",
      404
    );
  }

  const targetUser = await db.orm.public.User
    .where({ id: targetMembership.userId })
    .first();

  const managerUser = managerMembership
    ? await db.orm.public.User
        .where({ id: managerMembership.userId })
        .first()
    : null;

  const previousManager = targetMembership.managerId
    ? await db.orm.public.WorkspaceMember
        .where({ id: targetMembership.managerId })
        .first()
    : null;

  const previousManagerUser = previousManager
    ? await db.orm.public.User
        .where({ id: previousManager.userId })
        .first()
    : null;

  const action =
    data.managerId === null
      ? "MEMBER_MANAGER_UNASSIGNED"
      : targetMembership.managerId
        ? "MEMBER_MANAGER_CHANGED"
        : "MEMBER_MANAGER_ASSIGNED";

  const description =
    data.managerId === null
      ? `Removed reporting manager from ${targetUser?.name ?? "member"}`
      : `Assigned ${managerUser?.name ?? "manager"} as reporting manager for ${targetUser?.name ?? "member"}`;

  await logActivity({
    action,
    entityType: "WORKSPACE_MEMBER",
    entityId: memberId,
    description,
    actorId,
    workspaceId,
  });

  if (targetUser) {
    try {
      const actor = await db.orm.public.User
        .where({ id: actorId })
        .first();

      const workspace = await db.orm.public.Workspace
        .where({ id: workspaceId })
        .first();

      const managerMessage = data.managerId
        ? `Your reporting manager in "${workspace?.name ?? "Workspace"}" is now ${managerUser?.name ?? "your assigned manager"}.`
        : `Your reporting manager has been removed from "${workspace?.name ?? "Workspace"}".`;

      await createNotification({
        recipientId: targetUser.id,
        actorId,
        workspaceId,
        title: data.managerId
          ? "Reporting manager assigned"
          : "Reporting manager removed",
        message: `${actor?.name ?? "A workspace administrator"} ${managerMessage}`,
        type: "WORKSPACE_MANAGER_UPDATED",
        entityType: "WORKSPACE",
        entityId: workspaceId,
      });

      if (managerUser && managerUser.id !== targetUser.id) {
        await createNotification({
          recipientId: managerUser.id,
          actorId,
          workspaceId,
          title: "New direct report assigned",
          message: `${targetUser.name} has been assigned to you as a direct report in "${workspace?.name ?? "Workspace"}".`,
          type: "WORKSPACE_MANAGER_ASSIGNED",
          entityType: "WORKSPACE",
          entityId: workspaceId,
        });
      }

      if (
        previousManagerUser &&
        previousManagerUser.id !== managerUser?.id &&
        previousManagerUser.id !== targetUser.id
      ) {
        await createNotification({
          recipientId: previousManagerUser.id,
          actorId,
          workspaceId,
          title: "Direct report reassigned",
          message: `${targetUser.name} is no longer assigned to you in "${workspace?.name ?? "Workspace"}".`,
          type: "WORKSPACE_MANAGER_REMOVED",
          entityType: "WORKSPACE",
          entityId: workspaceId,
        });
      }
    } catch (error) {
      console.error(
        "Manager assignment notification error:",
        error
      );
    }
  }

  return updatedMember;
}

// 8. REMOVE WORKSPACE MEMBER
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

  if (targetMembership.userId === actorId) {
    throw new WorkspaceError(
      "You cannot remove yourself from the workspace.",
      403
    );
  }

  if (
    actorMembership.role === "ADMIN" &&
    targetMembership.role === "ADMIN"
  ) {
    throw new WorkspaceError(
      "ADMIN cannot remove another ADMIN.",
      403
    );
  }

  if (targetMembership.role === "MANAGER") {
    const directReports = await db.orm.public.WorkspaceMember
      .where({
        workspaceId,
        managerId: memberId,
      })
      .all();

    if (directReports.length > 0) {
      throw new WorkspaceError(
        "This manager has direct reports. Reassign those members before removing the manager.",
        409
      );
    }
  }

  // Fetch user and workspace before deleting the membership.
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
    console.error(
      "Workspace member removal notification error:",
      error
    );
  }

  return {
    id: memberId,
    message: "Workspace member removed successfully.",
  };
}

// 9. UPDATE WORKSPACE (OWNER ONLY)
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

// 10. DELETE WORKSPACE (OWNER ONLY)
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

  const members = await db.orm.public.WorkspaceMember
    .where({ workspaceId })
    .all();

  for (const member of members) {
    await db.orm.public.WorkspaceMember
      .where({ id: member.id })
      .deleteFirst();
  }

  const activities = await db.orm.public.ActivityLog
    .where({ workspaceId })
    .all();

  for (const activity of activities) {
    await db.orm.public.ActivityLog
      .where({ id: activity.id })
      .deleteFirst();
  }

  await db.orm.public.Workspace
    .where({ id: workspaceId })
    .deleteFirst();

  return {
    id: workspaceId,
    message: "Workspace deleted successfully.",
  };
}

// 11. GET AVAILABLE WORKSPACE USERS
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
