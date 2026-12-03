import {
  RegisterValidationSchema,
  type RegisterInput,
} from "../schemas/validation.schema";

import type { ValidationResult } from "../types/validaton.type";

export const validateRegisterUser = (
  data: unknown,
): ValidationResult<RegisterInput> => {
  const result = RegisterValidationSchema.safeParse(data);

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
