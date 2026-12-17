import type { NextFunction, Request, Response } from "express";
import { CustomError } from "../utils/CustomError";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma";

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (error instanceof CustomError) {
    return res.status(error.statusCode).json({
      ok: false,
      message: error.message,
      error: error.issues,
    });
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      ok: false,
      message: "Validation failed.",
      error: error.issues,
    });
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    return res.status(400).json({
      ok: false,
      message: "Invalid Json payload.",
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return res.status(409).json({
        ok: false,
        message: "Resource already exists.",
      });
    } else if (error.code === "P2025") {
      return res.status(404).json({
        ok: false,
        message: "Resource not found.",
      });
    } else if (error.code === "P2003") {
      return res.status(400).json({
        ok: false,
        message: "Invalid reference.",
      });
    }
  }

  console.error(error);
  return res.status(500).json({
    ok: false,
    message: "Internal Server Error",
  });
};
