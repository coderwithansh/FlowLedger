
import type { RequestHandler } from "express";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  NotificationError,
} from "../services/notification.service";

// Get all notifications
export const getAll: RequestHandler = async (req, res) => {
  try {
    const pageValue = Number(req.query.page ?? 1);
    const limitValue = Number(req.query.limit ?? 20);

    if (
      !Number.isInteger(pageValue) ||
      pageValue < 1 ||
      !Number.isInteger(limitValue) ||
      limitValue < 1 ||
      limitValue > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination values.",
      });
      return;
    }

    const unreadOnly =
      req.query.unreadOnly === "true";

    const result = await getNotifications({
      recipientId: req.user!.id,
      page: pageValue,
      limit: limitValue,
      unreadOnly,
    });

    res.status(200).json({
      success: true,
      message: "Notifications fetched successfully.",
      data: result,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Get unread notification count
export const getUnreadCount: RequestHandler = async (
  req,
  res
) => {
  try {
    const result = await getUnreadNotificationCount(
      req.user!.id
    );

    res.status(200).json({
      success: true,
      message: "Unread notification count fetched successfully.",
      data: result,
    });
  } catch (error) {
    console.error("Get unread count error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Mark one notification as read
export const markAsRead: RequestHandler = async (
  req,
  res
) => {
  try {
    const result = await markNotificationAsRead(
      req.params.id as string,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    if (error instanceof NotificationError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Mark notification as read error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Mark all notifications as read
export const markAllAsRead: RequestHandler = async (
  req,
  res
) => {
  try {
    const result = await markAllNotificationsAsRead(
      req.user!.id
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        updatedCount: result.updatedCount,
      },
    });
  } catch (error) {
    console.error("Mark all notifications as read error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Delete one notification
export const remove: RequestHandler = async (req, res) => {
  try {
    const result = await deleteNotification(
      req.params.id as string,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        id: result.id,
      },
    });
  } catch (error) {
    if (error instanceof NotificationError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Delete notification error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

