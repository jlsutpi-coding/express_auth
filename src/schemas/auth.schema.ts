import z from "zod";
import {
  displayNameSchema,
  emailSchema,
  usernameSchema,
  passwordSchema,
} from "./shared.schema";

export const registerValidationSchema = z.object({
  username: usernameSchema,
  email: emailSchema.optional(),
  password: passwordSchema,
  displayName: displayNameSchema.optional(),
});

export type RegisterInput = z.infer<typeof registerValidationSchema>;
