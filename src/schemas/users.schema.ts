import z from "zod";

export const updateUserProfileSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(20)
    .trim()
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores.",
    )
    .optional(),
  email: z.email().optional(),
});

export const updateUserPasswordSchema = z.object({
  currentPassword: z.string().min(6, "Current password is required").max(100),
  newPassword: z.string().min(6, "New password is required").max(100),
});

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
export type UpdateUserPasswordInput = z.infer<typeof updateUserPasswordSchema>;
