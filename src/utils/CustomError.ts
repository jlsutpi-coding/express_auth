import { ZodError } from "zod";

export class CustomError extends Error {
  statusCode: number;
  issues: ZodError["issues"] | undefined;

  constructor(message: string, statusCode: number, err?: ZodError["issues"]) {
    super(message);
    this.statusCode = statusCode;
    this.issues = err;
  }
}
