import z from "zod";
import { normalizeEmail } from "../utils/normalize";

export const updateUserProfileSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(4, "Username must be at least 4 characters.")
      .max(30, "Username must be 30 characters or less")
      .toLowerCase()
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores.",
      )
      .optional(),
    displayName: z
      .string()
      .trim()
      .max(50, "Display name must be 50 characters or less")
      .optional(),
    email: z
      .email("Invalid email address")
      .trim()
      .toLowerCase()
      .transform((val) => normalizeEmail(val))
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const updateUserPasswordSchema = z.object({
  currentPassword: z.string().min(6, "Current password is required").max(100),
  newPassword: z.string().min(6, "New password is required").max(100),
});

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
export type UpdateUserPasswordInput = z.infer<typeof updateUserPasswordSchema>;
