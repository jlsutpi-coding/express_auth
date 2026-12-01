// src/config/env.ts
import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url("Must be a valid database URL"),

  DISCORD_CLIENT_ID: z.string().min(1, "Discord Client ID is required"),
  DISCORD_CLIENT_SECRET: z.string().min(1, "Discord Client Secret is required"),
  DISCORD_CALLBACK_URL: z.url("Must be a valid callback URL"),

  PORT: z.string().min(1, "PORT is required"),
  COOKIE_SECRET: z.string().min(1, "COOKIE_SECRET is required"),
});

// Infer TypeScript type directly from the Zod schema
export type Env = z.infer<typeof envSchema>;

// Parse and export validated environment variables
export const env = envSchema.parse(process.env);
