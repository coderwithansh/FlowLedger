
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z
    .string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(100),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(50).optional(),
    avatar: z.string().url().nullable().optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.avatar !== undefined,
    { message: "At least one profile field is required." }
  );

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(8).max(100),
    newPassword: z.string().min(8).max(100),
  })
  .refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: "New password must be different from current password.",
      path: ["newPassword"],
    }
  );
