import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
});

export const updateWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
});

export const addWorkspaceMemberSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  role: z.enum(["ADMIN", "MANAGER", "MEMBER"]).default("MEMBER"),
});

export const updateWorkspaceMemberSchema = z.object({
  role: z.enum(["ADMIN", "MANAGER", "MEMBER"]),
});

export const assignWorkspaceMemberManagerSchema = z.object({
  managerId: z.string().uuid().nullable(),
});