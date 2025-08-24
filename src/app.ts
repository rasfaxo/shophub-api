import express, { Express } from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import { errorHandler } from "./common/middleware/errorHandler";
import { notFound } from "./common/middleware/notFound";
import router from "./routes";
import { env } from "./config/env";

const app: Express = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Rate limiting
app.use(
  rateLimit({
    windowMs: parseInt(env.RATE_LIMIT_WINDOW_MS || "60000", 10),
    max: parseInt(env.RATE_LIMIT_MAX || "100", 10),
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Swagger / OpenAPI basic spec
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "ShopHub API", version: "1.0.0" },
  },
  apis: [],
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Route prefix
app.use("/api/v1", router);

app.use(notFound);
app.use(errorHandler);

// Basic root
app.get("/", (_req, res) => {
  res.json({ name: "ShopHub API", env: env.NODE_ENV, version: "1.0.0" });
});

export { app };
