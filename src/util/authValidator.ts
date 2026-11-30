import z from "zod";
import {
  RegisterValidationSchema,
  type RegisterInput,
} from "../schemas/validation.schema";

type ValidationResult<T> =
  | { success: true; error: null; data: T }
  | {
      success: false;
      error: z.core.$ZodIssue[];
      data: null;
    };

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
