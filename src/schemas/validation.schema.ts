import z from "zod";

export const RegisterValidationSchema = z.object({
  username: z.string().min(3).max(20).trim(),
  displayName: z.string().min(2).max(100).trim().optional(),
  password: z.string().min(6).max(100),
});

export const GetUserValidationSchema = z.object({
  filter: z.string().min(3).max(10).trim(),
});

export type RegisterInput = z.infer<typeof RegisterValidationSchema>;
export type GetUserInput = z.infer<typeof GetUserValidationSchema>;
