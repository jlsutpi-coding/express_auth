// src/config/env.ts
import "dotenv/config";
import z from "zod";
import { baseEnv } from "./env.base";

const appSchema = z.object({
  DATABASE_URL: z.url("Must be a valid database URL."),

  DISCORD_CLIENT_ID: z.string().min(1, "Discord Client ID is required."),
  DISCORD_CLIENT_SECRET: z
    .string()
    .min(1, "Discord Client Secret is required."),
  DISCORD_CALLBACK_URL: z.url("Must be a valid callback URL."),

  GOOGLE_CLIENT_ID: z.string().min(1, "Google Client ID is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "Google Client Secret is required."),
  GOOGLE_CALLBACK_URL: z.string().min(1, "Must be a valid callback URL."),

  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  COOKIE_SECRET: z.string().min(32, "COOKIE_SECRET is required."),
});

// Infer TypeScript type directly from the Zod schema
export type Env = z.infer<typeof appSchema>;

// Parse and export validated environment variables
export const appEnv = appSchema.parse(process.env); // for the application
export const env = { ...appEnv, ...baseEnv };
