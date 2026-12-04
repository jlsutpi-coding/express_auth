import {} from "../schemas/auth.schema";
import {
  UpdateUserProfileSchema,
  type UpdateUserProfileInput,
} from "../schemas/users.schema";

import type { ValidationResult } from "../types/validaton.type";

export const validateUpdateUserProfile = (
  data: unknown,
): ValidationResult<UpdateUserProfileInput> => {
  const result = UpdateUserProfileSchema.safeParse(data);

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
