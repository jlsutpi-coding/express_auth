import type { NextFunction, Request, Response } from "express";

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ msg: "Forbidden: Admin access required" });
  }

  return next();
};
