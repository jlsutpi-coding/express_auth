// src/config/env.ts
import "dotenv/config";
import z from "zod";

const baseSchema = z.object({
  DATABASE_URL: z.url().min(1, "DATABASE_URL is required"),
});

const appSchema = z.object({
  DATABASE_URL: z.url("Must be a valid database URL"),

  DISCORD_CLIENT_ID: z.string().min(1, "Discord Client ID is required"),
  DISCORD_CLIENT_SECRET: z.string().min(1, "Discord Client Secret is required"),
  DISCORD_CALLBACK_URL: z.url("Must be a valid callback URL"),

  PORT: z.string().min(1, "PORT is required"),
  COOKIE_SECRET: z.string().min(1, "COOKIE_SECRET is required"),
});

// Infer TypeScript type directly from the Zod schema
export type Env = z.infer<typeof appSchema>;

export const baseEnv = baseSchema.parse(process.env); // for prisma

// Parse and export validated environment variables
export const env = appSchema.parse(process.env); // for the application
