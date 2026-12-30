import { db } from "../prisma/db";

export class ActivityError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "ActivityError";
  }
}

// Internal helper: create activity log
export async function logActivity(data: {
  action: string;
  entityType: string;
  entityId: string;
  description?: string;
  actorId: string;
  workspaceId: string;
}) {
  return await db.orm.public.ActivityLog.create({
    action: data.action,
    entityType: data.entityType,
    entityId: data.entityId,
    description: data.description ?? null,
    actorId: data.actorId,
    workspaceId: data.workspaceId,
  });
}

// Get workspace activity logs
export async function getWorkspaceActivities(
  userId: string,
  workspaceId: string,
  page = 1,
  limit = 20
) {
  const membership = await db.orm.public.WorkspaceMember
    .where({ userId, workspaceId })
    .first();

  if (!membership) {
    throw new ActivityError(
      "Workspace not found or you do not have access.",
      404
    );
  }

  const activities = await db.orm.public.ActivityLog
    .where({ workspaceId })
    .all();

  // Newest activity first
  activities.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const total = activities.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;

  return {
    activities: activities.slice(startIndex, startIndex + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}