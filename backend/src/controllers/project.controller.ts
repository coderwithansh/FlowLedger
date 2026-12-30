
import type { RequestHandler } from "express";

import {
  createProjectSchema,
  updateProjectSchema,
} from "../validators/project.validator";

import {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  ProjectError,
} from "../services/project.service";

export const create: RequestHandler = async (req, res) => {
  try {
    const validation = createProjectSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const project = await createProject(
      req.user!.id,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Project created successfully.",
      data: { project },
    });
  } catch (error) {
    if (error instanceof ProjectError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Create project error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const getAll: RequestHandler = async (req, res) => {
  try {
    const projects = await getMyProjects(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Projects fetched successfully.",
      data: { projects },
    });
  } catch (error) {
    console.error("Get projects error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const getSingle: RequestHandler = async (req, res) => {
  try {
    const project = await getProjectById(
      req.user!.id,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Project fetched successfully.",
      data: { project },
    });
  } catch (error) {
    if (error instanceof ProjectError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get project error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const update: RequestHandler = async (req, res) => {
  try {
    const validation = updateProjectSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const project = await updateProject(
      req.user!.id,
      req.params.id as string,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      data: { project },
    });
  } catch (error) {
    if (error instanceof ProjectError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Update project error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const remove: RequestHandler = async (req, res) => {
  try {
    const result = await deleteProject(
      req.user!.id,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: { id: result.id },
    });
  } catch (error) {
    if (error instanceof ProjectError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Delete project error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
