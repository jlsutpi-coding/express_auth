import z from "zod";

export type ValidationResult<T> =
  | { success: true; error: null; data: T }
  | { success: false; error: z.core.$ZodIssue[]; data: null };
