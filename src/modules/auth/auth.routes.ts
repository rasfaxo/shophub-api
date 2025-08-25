import { Router } from "express";
import { register, login, refresh } from "./auth.controller";
import { registerSchema, loginSchema, refreshSchema } from "./auth.validation";
import { z } from "zod";
import { AppError } from "../../common/errors/AppError";

// Simple local validate middleware (could be shared)
function validate(schema: z.ZodSchema<any>) {
  return (req: any, _res: any, next: any) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(
        new AppError(
          "Validation error",
          400,
          parsed.error.flatten().fieldErrors
        )
      );
    }
    req.body = parsed.data;
    next();
  };
}

import type { Router as ExpressRouter } from "express";
const router: ExpressRouter = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", validate(refreshSchema), refresh);

export default router;
