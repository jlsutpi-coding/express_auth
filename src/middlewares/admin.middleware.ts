import type { NextFunction, Request, Response } from "express";
import { CustomError } from "../utils/CustomError";

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated() || !req.user) {
    throw new CustomError("Unauthorized.", 401);
  }

  if (req.user.role !== "ADMIN") {
    throw new CustomError("Admin access required.", 403);
  }

  return next();
};

export const validateUserId = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  const { id } = req.params;

  if (!id) {
    throw new CustomError("Bad request.", 400);
  }

  // CUID : Prisma uses CUID to generate id (e.g., clx123abc...)
  // Basic CUID check: start with 'c' and roughly 25 chars

  const cuidRegex = /^c[a-z0-9]{24}$/;
  if (!id || !cuidRegex.test(id)) {
    throw new CustomError("Invalid User ID format", 400);
  }

  next();
};
