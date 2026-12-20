import type { Request, Response, NextFunction } from "express";
import type { ApiResponse } from "../types/api";

// 1. check if user is authenticated
export const requireAuth = (
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction,
) => {
  if (!req.isAuthenticated()) {
    return res
      .status(401)
      .send({ ok: false, msg: "User is not authenticated." });
  }
  next();
};
