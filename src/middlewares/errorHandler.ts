import type { NextFunction, Request, Response } from "express";
import { CustomError } from "../utils/CustomError";

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errorData = undefined;

  if (error instanceof CustomError) {
    statusCode = error.statusCode;
    message = error.message;
    errorData = error.issues;
  } else if (error instanceof Error) {
    message = error.message;
  }

  res.status(statusCode).json({ ok: false, msg: message, errors: errorData });
};
