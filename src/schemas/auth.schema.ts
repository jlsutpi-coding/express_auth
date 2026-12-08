import z from "zod";

export const registerValidationSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(20)
    .trim()
    .regex(/^[a-zA-Z0-9_]+$/, {
      message: "Username can only contain letters, numbers, and underscores.",
    }),
  email: z.email().optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(100, "Password must be at most 100 characters long."),
  displayName: z
    .string()
    .min(3, "Username must be at least 3 characters.")
    .max(100)
    .optional(),
});

export type RegisterInput = z.infer<typeof registerValidationSchema>;
