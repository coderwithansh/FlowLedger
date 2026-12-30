
import { z } from "zod";

export const createCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
  taskId: z.string().uuid(),
});

export const updateCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required." }
);
