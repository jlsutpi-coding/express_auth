import type { Request, Response, NextFunction } from "express";

// 1. check if user is authenticated
export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send({ msg: "User is not authenticated." });
  }
  next();
};

// 2. check if user is admin
export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send({ msg: "User is not authenticated." });
  }

  const user = req.user as { role?: string };

  if (user.role !== "ADMIN") {
    return res.status(403).send({ msg: "User is not authorized." });
  }

  next();
};
