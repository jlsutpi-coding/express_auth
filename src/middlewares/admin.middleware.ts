import type { NextFunction, Request, Response } from "express";

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ ok: false, msg: "Unauthorized." });
  }

  if (req.user.role !== "ADMIN") {
    return res
      .status(403)
      .json({ ok: false, msg: "Forbidden: Admin access required" });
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
    return res.status(400).json({ ok: false, msg: "User ID is required." });
  }

  // CUID : Prisma uses CUID to generate id (e.g., clx123abc...)
  // Basic CUID check: start with 'c' and roughly 25 chars

  const cuidRegex = /^c[a-z0-9]{24}$/;
  if (!id || !cuidRegex.test(id)) {
    return res.status(400).json({ ok: false, msg: "Invalid User ID format" });
  }

  next();
};
