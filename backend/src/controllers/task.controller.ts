
import type { RequestHandler } from "express";

import {
  createTaskSchema,
  updateTaskSchema,
} from "../validators/task.validator";

import {
  createTask,
  getTasksByProject,
  getTaskById,
  updateTask,
  deleteTask,
  assignTask,
  TaskError,
} from "../services/task.service";

// Create task
export const create: RequestHandler = async (req, res) => {
  try {
    const validation = createTaskSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const task = await createTask(
      req.user!.id,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Task created successfully.",
      data: { task },
    });
  } catch (error) {
    if (error instanceof TaskError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Create task error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Get project tasks
export const getAll: RequestHandler = async (req, res) => {
  try {
    const projectId = req.query.projectId;

    if (typeof projectId !== "string") {
      res.status(400).json({
        success: false,
        message: "Valid projectId is required.",
      });
      return;
    }

    const tasks = await getTasksByProject(
      req.user!.id,
      projectId
    );

    res.status(200).json({
      success: true,
      message: "Tasks fetched successfully.",
      data: { tasks },
    });
  } catch (error) {
    if (error instanceof TaskError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get tasks error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Get single task
export const getSingle: RequestHandler = async (req, res) => {
  try {
    const result = await getTaskById(
      req.user!.id,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Task fetched successfully.",
      data: result,
    });
  } catch (error) {
    if (error instanceof TaskError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get task error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Update task
export const update: RequestHandler = async (req, res) => {
  try {
    const validation = updateTaskSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const task = await updateTask(
      req.user!.id,
      req.params.id as string,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      data: { task },
    });
  } catch (error) {
    if (error instanceof TaskError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Update task error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Assign task
export const assign: RequestHandler = async (req, res) => {
  try {
    const assigneeId = req.body.assigneeId;

    if (
      assigneeId !== null &&
      (typeof assigneeId !== "string" || !assigneeId.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Valid assigneeId or null is required.",
      });
      return;
    }

    const task = await assignTask(
      req.user!.id,
      req.params.id as string,
      assigneeId
    );

    res.status(200).json({
      success: true,
      message: "Task assigned successfully.",
      data: { task },
    });
  } catch (error) {
    if (error instanceof TaskError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Assign task error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Delete task
export const remove: RequestHandler = async (req, res) => {
  try {
    const result = await deleteTask(
      req.user!.id,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: { id: result.id },
    });
  } catch (error) {
    if (error instanceof TaskError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Delete task error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
