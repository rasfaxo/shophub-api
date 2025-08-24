import { Router, Router as ExpressRouter } from "express";
import authRoutes from "../modules/auth/auth.routes";
import { authenticate } from "../common/middleware/auth/authenticate";
import { authorizeRoles } from "../common/middleware/auth/authorize";

const router: ExpressRouter = Router();

// Health check
router.get("/healthz", (_req, res) => res.json({ status: "ok" }));

// Protected admin example
router.get(
  "/admin/ping",
  authenticate,
  authorizeRoles("ADMIN"),
  (_req, res) => {
    res.json({ message: "admin pong" });
  }
);

// Auth routes
router.use("/auth", authRoutes);

export default router;
