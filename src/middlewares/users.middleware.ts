import type { Request, Response, NextFunction } from "express";

// 1. check if user is authenticated
export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated()) {
    return res
      .status(401)
      .send({ ok: false, msg: "User is not authenticated." });
  }
  next();
};
