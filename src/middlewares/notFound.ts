import type { Request, Response } from "express";
import { CustomError } from "../utils/CustomError";

export const notFound = (req: Request, res: Response) => {
  throw new CustomError("Route not found.", 404);
};
