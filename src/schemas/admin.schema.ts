import z from "zod";

export const updateRoleValidateSchema = z.object({
  role: z.enum(["ADMIN", "USER"], {
    error: () => ({ message: "Role must be either 'ADMIN' or 'User'" }),
  }),
});

export type RoleValidationInput = z.infer<typeof updateRoleValidateSchema>;
