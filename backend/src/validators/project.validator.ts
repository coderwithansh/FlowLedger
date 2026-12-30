
import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(["ACTIVE", "ON_HOLD", "COMPLETED"]).optional(),
  startDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  workspaceId: z.string().uuid(),
}).refine(
  (data) =>
    !data.startDate ||
    !data.dueDate ||
    data.dueDate >= data.startDate,
  {
    message: "Due date cannot be before start date.",
    path: ["dueDate"],
  }
);

export const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  status: z.enum(["ACTIVE", "ON_HOLD", "COMPLETED"]).optional(),
  startDate: z.coerce.date().nullable().optional(),
  dueDate: z.coerce.date().nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required." }
);
