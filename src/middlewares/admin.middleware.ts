import type { NextFunction, Request, Response } from "express";

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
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
    return res.status(400).json({ error: "Author ID is required!" });
  }

  // CUID : Prisma uses CUID to generate id (e.g., clx123abc...)
  // Basic CUID check: start with 'c' and roughly 25 chars
  if (!id.startsWith("c") || id.length < 25) {
    return res.status(400).json({ error: "Invalid User ID format" });
  }

  next();
};
