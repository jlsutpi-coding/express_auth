import z from "zod";

export const UpdateUserProfileSchema = z.object({
  username: z.string().min(3).max(20).trim().optional(),
  displayName: z.string().min(2).max(100).trim().optional(),
});

export type UpdateUserProfileInput = z.infer<typeof UpdateUserProfileSchema>;
