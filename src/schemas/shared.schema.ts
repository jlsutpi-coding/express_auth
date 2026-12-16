import z from "zod";
import { normalizeEmail } from "../utils/normalize";

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(100, "Password must be at most 100 characters.");

export const usernameSchema = z
  .string()
  .trim()
  .min(4, "Username must be at least 4 characters.")
  .max(50, "Username must be at most 50 characters.")
  .toLowerCase()
  .regex(
    /^[a-zA-Z0-9_]+$/,
    "Username can only contain letters, numbers, and underscores.",
  );

export const displayNameSchema = z
  .string()
  .trim()
  .min(4, "Display name must be at least 4 characters.")
  .max(50, "Display name must be 50 characters or less.");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Invalid email address."))
  .transform((val) => normalizeEmail(val));
