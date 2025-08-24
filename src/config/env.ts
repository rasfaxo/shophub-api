import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const baseSchema = {
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.string().default("3000"),
  REDIS_URL: z.string().url().optional(),
  RATE_LIMIT_WINDOW_MS: z.string().optional(),
  RATE_LIMIT_MAX: z.string().optional(),
};

const prodSchema = z.object({
  ...baseSchema,
  DATABASE_URL: z.string().url({ message: "DATABASE_URL must be a valid URL" }),
  JWT_ACCESS_SECRET: z.string().min(20),
  JWT_REFRESH_SECRET: z.string().min(20),
});

const testSchema = z.object({
  ...baseSchema,
  DATABASE_URL: z
    .string()
    .default("postgresql://shophub:shophub@localhost:5432/test?schema=public"),
  JWT_ACCESS_SECRET: z.string().default("test_access_secret_1234567890"),
  JWT_REFRESH_SECRET: z.string().default("test_refresh_secret_1234567890"),
});

const envSchema = process.env.NODE_ENV === "test" ? testSchema : prodSchema;
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "❌ Invalid environment variables",
    parsed.error.flatten().fieldErrors
  );
  if (process.env.NODE_ENV !== "test") process.exit(1);
  throw new Error("Invalid environment for tests");
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
