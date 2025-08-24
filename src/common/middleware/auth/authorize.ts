import { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError";

export function authorizeRoles(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError("Unauthorized", 401));
    if (roles.length && !roles.includes(req.user.role || "USER")) {
      return next(new AppError("Forbidden", 403));
    }
    return next();
  };
}
