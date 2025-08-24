import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import { env } from "../../../config/env";
import { AppError } from "../../errors/AppError";

export interface AuthPayload {
  sub: string;
  email: string;
  type: "access";
  iat?: number;
  exp?: number;
  role?: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new AppError("Unauthorized", 401));
  }
  const token = header.substring(7);
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    if (payload.type !== "access") throw new AppError("Invalid token", 401);
    req.user = payload;
    return next();
  } catch (err) {
    return next(new AppError("Unauthorized", 401));
  }
}
