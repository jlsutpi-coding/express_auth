import {} from "../schemas/auth.schema";
import {
  updateUserPasswordSchema,
  updateUserProfileSchema,
  type UpdateUserPasswordInput,
  type UpdateUserProfileInput,
} from "../schemas/users.schema";

import type { ValidationResult } from "../types/validation.type";

export const validateUpdateUserProfile = (
  data: unknown,
): ValidationResult<UpdateUserProfileInput> => {
  const result = updateUserProfileSchema.safeParse(data);

  // check if validation failed
  if (!result.success) {
    return {
      success: false,
      error: result.error.issues,
      data: null,
    };
  }

  return {
    success: true,
    error: null,
    data: result.data,
  };
};

export const validateUpdateUserPassword = (
  data: unknown,
): ValidationResult<UpdateUserPasswordInput> => {
  const result = updateUserPasswordSchema.safeParse(data);

  // check if validation failed
  if (!result.success) {
    return {
      success: false,
      error: result.error.issues,
      data: null,
    };
  }

  return {
    success: true,
    error: null,
    data: result.data,
  };
};
