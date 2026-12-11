import type { NextFunction, Request, Response } from "express";
import passport from "passport";
import { CustomError } from "../utils/CustomError";
import { loginUser } from "../controllers/auth.controller";

export const loginLocalStrategy = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  passport.authenticate(
    "local",
    (
      err: unknown,
      user: Express.User | false | null,
      info?: { message?: string },
    ) => {
      if (err) {
        return next(err);
      }

      if (!user) {
        return next(
          new CustomError(info?.message ?? "Invalid credentials.", 401),
        );
      }

      req.login(user, (loginErr) => {
        if (loginErr) {
          return next(loginErr);
        }
        return loginUser(req, res);
      });
    },
  )(req, res, next);
};
