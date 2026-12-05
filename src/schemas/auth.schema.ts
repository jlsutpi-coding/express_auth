import z from "zod";

export const RegisterValidationSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(20)
    .trim()
    .regex(/^[a-zA-Z0-9_]+$/, {
      message: "Username can only contain letters, numbers, and underscores.",
    }),
  email: z.email().max(100).trim(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(100, "Password must be at most 100 characters long."),
});

export type RegisterInput = z.infer<typeof RegisterValidationSchema>;
