import type { RequestHandler } from "express";

import {
  createWorkspaceSchema,
  addWorkspaceMemberSchema,
  updateWorkspaceMemberSchema,
  updateWorkspaceSchema,
  assignWorkspaceMemberManagerSchema,
} from "../validators/workspace.validator";

import {
  createWorkspace,
  getMyWorkspaces,
  getWorkspaceById,
  getWorkspaceMembers,
  addWorkspaceMember,
  updateWorkspaceMemberRole,
  assignWorkspaceMemberManager,
  removeWorkspaceMember,
  updateWorkspace,
  deleteWorkspace,
  getAvailableWorkspaceUsers,
  WorkspaceError,
} from "../services/workspace.service";

// CREATE WORKSPACE
export const create: RequestHandler = async (req, res) => {
  try {
    const validation = createWorkspaceSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const workspace = await createWorkspace(
      req.user!.id,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Workspace created successfully.",
      data: { workspace },
    });
  } catch (error) {
    console.error("Create workspace error:", error);

    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET MY WORKSPACES
export const getMine: RequestHandler = async (req, res) => {
  try {
    const workspaces = await getMyWorkspaces(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Workspaces fetched successfully.",
      data: { workspaces },
    });
  } catch (error) {
    console.error("Get workspaces error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET WORKSPACE BY ID
export const getById: RequestHandler = async (req, res) => {
  try {
    const workspace = await getWorkspaceById(
      req.user!.id,
      String(req.params.id)
    );

    res.status(200).json({
      success: true,
      message: "Workspace fetched successfully.",
      data: { workspace },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get workspace error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET WORKSPACE MEMBERS
export const getMembers: RequestHandler = async (req, res) => {
  try {
    const members = await getWorkspaceMembers(
      req.user!.id,
      String(req.params.id)
    );

    res.status(200).json({
      success: true,
      message: "Workspace members fetched successfully.",
      data: { members },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get workspace members error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ADD WORKSPACE MEMBER
export const addMember: RequestHandler = async (req, res) => {
  try {
    const validation = addWorkspaceMemberSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const member = await addWorkspaceMember(
      req.user!.id,
      String(req.params.id),
      validation.data
    );

    res.status(201).json({
      success: true,
      message: "Workspace member added successfully.",
      data: { member },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Add workspace member error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// UPDATE MEMBER ROLE
export const updateMember: RequestHandler = async (req, res) => {
  try {
    const validation = updateWorkspaceMemberSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const member = await updateWorkspaceMemberRole(
      req.user!.id,
      String(req.params.id),
      String(req.params.memberId),
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Workspace member role updated successfully.",
      data: { member },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Update workspace member error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// REMOVE WORKSPACE MEMBER
export const removeMember: RequestHandler = async (req, res) => {
  try {
    const result = await removeWorkspaceMember(
      req.user!.id,
      String(req.params.id),
      String(req.params.memberId)
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: { id: result.id },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Remove workspace member error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
// UPDATE WORKSPACE
export const update: RequestHandler = async (req, res) => {
  try {
    const validation = updateWorkspaceSchema.safeParse(req.body);

    if (
      !validation.success ||
      !validation.data.name
    ) {
      res.status(400).json({
        success: false,
        message: "A valid workspace name is required.",
        errors: validation.success
          ? undefined
          : validation.error.flatten(),
      });
      return;
    }

    const workspace = await updateWorkspace(
      req.user!.id,
      String(req.params.id),
      { name: validation.data.name }
    );

    res.status(200).json({
      success: true,
      message: "Workspace updated successfully.",
      data: { workspace },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Update workspace error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// DELETE WORKSPACE
export const remove: RequestHandler = async (req, res) => {
  try {
    const result = await deleteWorkspace(
      req.user!.id,
      String(req.params.id)
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: { id: result.id },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Delete workspace error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET REGISTERED USERS AVAILABLE TO ADD
export const getAvailableUsers: RequestHandler = async (
  req,
  res
) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search
        : "";

    const users = await getAvailableWorkspaceUsers(
      req.user!.id,
      String(req.params.id),
      search
    );

    res.status(200).json({
      success: true,
      message: "Available registered users fetched successfully.",
      data: { users },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Get available users error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
// ASSIGN OR CHANGE A MEMBER'S MANAGER
export const assignMemberManager: RequestHandler = async (
  req,
  res
) => {
  try {
    const validation =
      assignWorkspaceMemberManagerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.flatten(),
      });
      return;
    }

    const member = await assignWorkspaceMemberManager(
      req.user!.id,
      String(req.params.id),
      String(req.params.memberId),
      validation.data
    );

    res.status(200).json({
      success: true,
      message: validation.data.managerId
        ? "Member manager assigned successfully."
        : "Member manager removed successfully.",
      data: { member },
    });
  } catch (error) {
    if (error instanceof WorkspaceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Assign member manager error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};