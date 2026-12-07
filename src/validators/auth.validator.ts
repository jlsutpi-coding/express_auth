import {
  registerValidationSchema,
  type RegisterInput,
} from "../schemas/auth.schema";

import type { ValidationResult } from "../types/validation.type";

export const validateRegisterUser = (
  data: unknown,
): ValidationResult<RegisterInput> => {
  const result = registerValidationSchema.safeParse(data);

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
