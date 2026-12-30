
import { db } from "../prisma/db";
import { logActivity } from "./activity.service";

export class ProjectError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "ProjectError";
  }
}

async function getMembership(
  userId: string,
  workspaceId: string
) {
  const membership = await db.orm.public.WorkspaceMember
    .where({ userId, workspaceId })
    .first();

  if (!membership) {
    throw new ProjectError(
      "Workspace not found or you do not have access.",
      404
    );
  }

  return membership;
}

export async function createProject(
  userId: string,
  data: {
    name: string;
    description?: string;
    status?: string;
    startDate?: Date;
    dueDate?: Date;
    workspaceId: string;
  }
) {
  const membership = await getMembership(
    userId,
    data.workspaceId
  );

  if (!["OWNER", "ADMIN", "MANAGER"].includes(membership.role)) {
    throw new ProjectError(
      "You do not have permission to create projects.",
      403
    );
  }

  const project = await db.orm.public.Project.create({
    name: data.name,
    description: data.description ?? null,
    status: data.status ?? "ACTIVE",
    startDate: data.startDate ?? null,
    dueDate: data.dueDate ?? null,
    workspaceId: data.workspaceId,
    createdById: userId,
  });

  await logActivity({
    action: "PROJECT_CREATED",
    entityType: "PROJECT",
    entityId: project.id,
    description: `Created project "${project.name}"`,
    actorId: userId,
    workspaceId: data.workspaceId,
  });

  return project;
}

export async function getMyProjects(userId: string) {
  const memberships = await db.orm.public.WorkspaceMember
    .where({ userId })
    .all();

  const projects = await Promise.all(
    memberships.map(async (membership) => {
      return await db.orm.public.Project
        .where({ workspaceId: membership.workspaceId })
        .all();
    })
  );

  return projects.flat();
}

export async function getProjectById(
  userId: string,
  projectId: string
) {
  const project = await db.orm.public.Project
    .where({ id: projectId })
    .first();

  if (!project) {
    throw new ProjectError("Project not found.", 404);
  }

  await getMembership(userId, project.workspaceId);

  return project;
}

export async function updateProject(
  userId: string,
  projectId: string,
  data: {
    name?: string;
    description?: string | null;
    status?: string;
    startDate?: Date | null;
    dueDate?: Date | null;
  }
) {
  const project = await getProjectById(userId, projectId);

  const membership = await getMembership(
    userId,
    project.workspaceId
  );

  if (!["OWNER", "ADMIN", "MANAGER"].includes(membership.role)) {
    throw new ProjectError(
      "You do not have permission to update this project.",
      403
    );
  }

  const startDate = data.startDate === undefined
    ? project.startDate
    : data.startDate;

  const dueDate = data.dueDate === undefined
    ? project.dueDate
    : data.dueDate;

  if (startDate && dueDate && dueDate < startDate) {
    throw new ProjectError(
      "Due date cannot be before start date.",
      400
    );
  }

  const updatedProject = await db.orm.public.Project
    .where({ id: projectId })
    .updateFirst(data);

  if (!updatedProject) {
    throw new ProjectError("Project not found.", 404);
  }

  await logActivity({
    action: "PROJECT_UPDATED",
    entityType: "PROJECT",
    entityId: projectId,
    description: `Updated project "${updatedProject.name}"`,
    actorId: userId,
    workspaceId: project.workspaceId,
  });

  return updatedProject;
}

export async function deleteProject(
  userId: string,
  projectId: string
) {
  const project = await getProjectById(userId, projectId);

  const membership = await getMembership(
    userId,
    project.workspaceId
  );

  if (!["OWNER", "ADMIN"].includes(membership.role)) {
    throw new ProjectError(
      "Only workspace Owner or Admin can delete projects.",
      403
    );
  }

  await db.orm.public.Project
    .where({ id: projectId })
    .deleteFirst();

  await logActivity({
    action: "PROJECT_DELETED",
    entityType: "PROJECT",
    entityId: projectId,
    description: `Deleted project "${project.name}"`,
    actorId: userId,
    workspaceId: project.workspaceId,
  });

  return {
    id: projectId,
    message: "Project deleted successfully.",
  };
}
