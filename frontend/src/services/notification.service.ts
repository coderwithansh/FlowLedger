import api from "@/lib/axios";

import type {
  Notification,
  NotificationsResponse,
  NotificationPagination,
  UnreadCountResponse,
  MarkAllNotificationsReadResponse,
} from "@/types/notification.types";

interface GetNotificationsParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

interface NotificationsResult {
  notifications: Notification[];
  pagination: NotificationPagination;
}

const notificationService = {
  // Get notifications.
  async getNotifications(
    params: GetNotificationsParams = {}
  ): Promise<NotificationsResult> {
    const response = await api.get<NotificationsResponse>(
      "/notifications",
      { params }
    );

    return response.data.data;
  },

  // Get unread notification count.
  async getUnreadCount(): Promise<number> {
    const response = await api.get<UnreadCountResponse>(
      "/notifications/unread-count"
    );

    return response.data.data.unreadCount;
  },

  // Mark one notification as read.
  async markAsRead(id: string): Promise<void> {
    await api.patch(`/notifications/${id}/read`);
  },

  // Mark all notifications as read.
  async markAllAsRead(): Promise<number> {
    const response =
      await api.patch<MarkAllNotificationsReadResponse>(
        "/notifications/read-all"
      );

    return response.data.data.updatedCount;
  },

  // Delete a notification.
  async deleteNotification(id: string): Promise<void> {
    await api.delete(`/notifications/${id}`);
  },
};

export default notificationService;
