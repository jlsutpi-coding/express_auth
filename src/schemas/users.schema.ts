import z from "zod";

export const UpdateUserProfileSchema = z.object({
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
  email: z.email().max(100).trim().optional(),
});

export const UpdateUserPasswordSchema = z.object({
  currentPassword: z.string().min(6, "Current password is required").max(100),
  newPassword: z.string().min(6, "New password is required").max(100),
});

export type UpdateUserProfileInput = z.infer<typeof UpdateUserProfileSchema>;
export type UpdateUserPasswordInput = z.infer<typeof UpdateUserPasswordSchema>;
