
import type { RequestHandler } from "express";

import {
  createCommentSchema,
  updateCommentSchema,
} from "../validators/comment.validator";

import {
  createComment,
  getCommentsByTask,
  getCommentById,
  updateComment,
  deleteComment,
  CommentError,
} from "../services/comment.service";

// Create comment
export const create: RequestHandler = async (req, res) => {
  try {
    const validation = createCommentSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const comment = await createComment(
      req.user!.id,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Comment created successfully.",
      data: { comment },
    });
  } catch (error) {
    if (error instanceof CommentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Create comment error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Get task comments
export const getAll: RequestHandler = async (req, res) => {
  try {
    const taskId = req.query.taskId;

    if (typeof taskId !== "string") {
      res.status(400).json({
        success: false,
        message: "Valid taskId is required.",
      });
      return;
    }

    const comments = await getCommentsByTask(
      req.user!.id,
      taskId
    );

    res.status(200).json({
      success: true,
      message: "Comments fetched successfully.",
      data: { comments },
    });
  } catch (error) {
    if (error instanceof CommentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get comments error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Get single comment
export const getSingle: RequestHandler = async (req, res) => {
  try {
    const comment = await getCommentById(
      req.user!.id,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Comment fetched successfully.",
      data: { comment },
    });
  } catch (error) {
    if (error instanceof CommentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get comment error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Update comment
export const update: RequestHandler = async (req, res) => {
  try {
    const validation = updateCommentSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const comment = await updateComment(
      req.user!.id,
      req.params.id as string,
      validation.data.content
    );

    res.status(200).json({
      success: true,
      message: "Comment updated successfully.",
      data: { comment },
    });
  } catch (error) {
    if (error instanceof CommentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Update comment error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Delete comment
export const remove: RequestHandler = async (req, res) => {
  try {
    const result = await deleteComment(
      req.user!.id,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: { id: result.id },
    });
  } catch (error) {
    if (error instanceof CommentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Delete comment error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
