import type { RequestHandler } from "express";

import {
  getWorkspaceActivities,
  ActivityError,
} from "../services/activity.service";

export const getAll: RequestHandler = async (req, res) => {
  try {
    const workspaceId = req.query.workspaceId;

    if (typeof workspaceId !== "string" || !workspaceId.trim()) {
      res.status(400).json({
        success: false,
        message: "Valid workspaceId is required.",
      });
      return;
    }

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100.",
      });
      return;
    }

    const result = await getWorkspaceActivities(
      req.user!.id,
      workspaceId,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      message: "Activity logs fetched successfully.",
      data: result,
    });
  } catch (error) {
    if (error instanceof ActivityError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get activities error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};