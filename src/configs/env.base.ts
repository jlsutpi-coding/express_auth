import z from "zod";
import "dotenv/config";

const baseSchema = z.object({
  DATABASE_URL: z.url().min(1, "DATABASE_URL is required."),
  ADMIN_NAME: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/, {
      message: "Username can only contain letters, numbers, and underscores.",
    })
    .trim(),
  ADMIN_PASSWORD: z.string().min(8).max(100),
  ADMIN_EMAIL: z.email(),
});

export const baseEnv = baseSchema.parse(process.env); // for prisma
