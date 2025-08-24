import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError";
import { logger } from "../logger";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return res
      .status(400)
      .json({ message: "Validation error", issues: err.issues });
  }
  if (err instanceof AppError) {
    if (err.statusCode >= 500) logger.error({ err }, "AppError");
    return res
      .status(err.statusCode)
      .json({ message: err.message, details: err.details });
  }
  logger.error({ err }, "Unhandled error");
  return res.status(500).json({ message: "Internal Server Error" });
}
