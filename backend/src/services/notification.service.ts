
import { db } from "../prisma/db";

export class NotificationError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "NotificationError";
  }
}

interface CreateNotificationInput {
  recipientId: string;
  actorId?: string | null;
  workspaceId?: string | null;
  title: string;
  message: string;
  type: string;
  entityType?: string | null;
  entityId?: string | null;
}

interface GetNotificationsInput {
  recipientId: string;
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

// Create notification
export async function createNotification(
  data: CreateNotificationInput
) {
  if (data.actorId === data.recipientId) {
    return null;
  }

  return await db.orm.public.Notification.create({
    recipientId: data.recipientId,
    actorId: data.actorId ?? null,
    workspaceId: data.workspaceId ?? null,
    title: data.title,
    message: data.message,
    type: data.type,
    entityType: data.entityType ?? null,
    entityId: data.entityId ?? null,
  });
}

// Get notifications for logged-in user
export async function getNotifications(
  data: GetNotificationsInput
) {
  const page = Math.max(1, data.page ?? 1);
  const limit = Math.min(
    100,
    Math.max(1, data.limit ?? 20)
  );

  const where: {
    recipientId: string;
    isRead?: boolean;
  } = {
    recipientId: data.recipientId,
  };

  if (data.unreadOnly) {
    where.isRead = false;
  }

  const notifications = await db.orm.public.Notification
    .where(where)
    .all();

  const sortedNotifications = notifications.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const total = sortedNotifications.length;

  return {
    notifications: sortedNotifications.slice(
      (page - 1) * limit,
      page * limit
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Get unread notification count
export async function getUnreadNotificationCount(
  recipientId: string
) {
  const notifications = await db.orm.public.Notification
    .where({
      recipientId,
      isRead: false,
    })
    .all();

  return {
    unreadCount: notifications.length,
  };
}

// Mark one notification as read
export async function markNotificationAsRead(
  notificationId: string,
  recipientId: string
) {
  const notification = await db.orm.public.Notification
    .where({
      id: notificationId,
      recipientId,
    })
    .first();

  if (!notification) {
    throw new NotificationError(
      "Notification not found.",
      404
    );
  }

  if (!notification.isRead) {
    await db.orm.public.Notification
      .where({
        id: notificationId,
        recipientId,
      })
      .updateFirst({
        isRead: true,
      });
  }

  return {
    message: "Notification marked as read.",
  };
}

// Mark all notifications as read
export async function markAllNotificationsAsRead(
  recipientId: string
) {
  const notifications = await db.orm.public.Notification
    .where({
      recipientId,
      isRead: false,
    })
    .all();

  for (const notification of notifications) {
    await db.orm.public.Notification
      .where({
        id: notification.id,
        recipientId,
      })
      .updateFirst({
        isRead: true,
      });
  }

  return {
    message: "All notifications marked as read.",
    updatedCount: notifications.length,
  };
}

// Delete one notification
export async function deleteNotification(
  notificationId: string,
  recipientId: string
) {
  const notification = await db.orm.public.Notification
    .where({
      id: notificationId,
      recipientId,
    })
    .first();

  if (!notification) {
    throw new NotificationError(
      "Notification not found.",
      404
    );
  }

  await db.orm.public.Notification
    .where({
      id: notificationId,
      recipientId,
    })
    .deleteFirst();

  return {
    id: notificationId,
    message: "Notification deleted successfully.",
  };
}

