import {
  updateUserPasswordSchema,
  updateUserProfileSchema,
  type UpdateUserPasswordInput,
  type UpdateUserProfileInput,
} from "../schemas/users.schema";

import type { ValidationResult } from "../types/validation.type";
import z from "zod";

const runValidation = <T>(
  schema: z.ZodType<T>,
  data: unknown,
): ValidationResult<T> => {
  const result = schema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      data: null,
      error: result.error.issues,
    };
  }

  return {
    data: result.data,
    error: null,
    success: true,
  };
};

export const validateUpdateUserProfile = (
  data: unknown,
): ValidationResult<UpdateUserProfileInput> => {
  return runValidation(updateUserProfileSchema, data);
};

export const validateUpdateUserPassword = (
  data: unknown,
): ValidationResult<UpdateUserPasswordInput> => {
  return runValidation(updateUserPasswordSchema, data);
};
