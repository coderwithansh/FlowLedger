
import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional(),
  status: z.enum([
    "TODO",
    "IN_PROGRESS",
    "REVIEW",
    "DONE",
  ]).optional(),
  priority: z.enum([
    "LOW",
    "MEDIUM",
    "HIGH",
    "URGENT",
  ]).optional(),
  dueDate: z.coerce.date().nullable().optional(),
  projectId: z.string().uuid(),
  assigneeId: z.string().uuid().nullable().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(150).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  status: z.enum([
    "TODO",
    "IN_PROGRESS",
    "REVIEW",
    "DONE",
  ]).optional(),
  priority: z.enum([
    "LOW",
    "MEDIUM",
    "HIGH",
    "URGENT",
  ]).optional(),
  dueDate: z.coerce.date().nullable().optional(),
  assigneeId: z.string().uuid().nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required." }
);
