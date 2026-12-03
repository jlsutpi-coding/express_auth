import {
  GetUserValidationSchema,
  type GetUserInput,
} from "../schemas/validation.schema";

import type { ValidationResult } from "../types/validaton.type";

export const validateGetUser = (
  data: unknown,
): ValidationResult<GetUserInput> => {
  const reuslt = GetUserValidationSchema.safeParse(data);
  if (!reuslt.success) {
    return {
      success: false,
      error: reuslt.error.issues,
      data: null,
    };
  }

  return {
    success: true,
    error: null,
    data: reuslt.data,
  };
};
