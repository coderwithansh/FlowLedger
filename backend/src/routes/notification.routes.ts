
import { Router } from "express";

import {
  getAll,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  remove,
} from "../controllers/notification.controller";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

const router = Router();

// All notification routes require authentication
router.use(authenticate, rateLimiter("api"));

// Get notifications
router.get("/", getAll);

// Get unread notification count
router.get("/unread-count", getUnreadCount);

// Mark all notifications as read
router.patch("/read-all", markAllAsRead);

// Mark one notification as read
router.patch("/:id/read", markAsRead);

// Delete one notification
router.delete("/:id", rateLimiter("write"), remove);

export default router;

