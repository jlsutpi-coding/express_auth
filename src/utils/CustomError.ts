import { ZodError } from "zod";

export class CustomError extends Error {
  readonly statusCode: number;
  readonly issues: ZodError["issues"] | undefined;

  constructor(message: string, statusCode: number, err?: ZodError["issues"]) {
    super(message);
    this.name = "CustomError";
    this.statusCode = statusCode;
    this.issues = err;
  }
}
