import type { Prisma } from "../../generated/prisma";

export const safeUserSelect = {
  id: true,
  username: true,
  email: true,
  role: true,
  displayName: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;
