import {
  updateRoleValidateSchema,
  type RoleValidationInput,
} from "../schemas/admin.schema";
import type { ValidationResult } from "../types/validation.type";

export const validateUserRole = (
  data: unknown,
): ValidationResult<RoleValidationInput> => {
  const result = updateRoleValidateSchema.safeParse(data);

  if (!result.success) {
    return {
      data: null,
      error: result.error.issues,
      success: false,
    };
  }

  return {
    data: result.data,
    error: null,
    success: true,
  };
};
