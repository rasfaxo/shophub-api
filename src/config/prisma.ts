import { PrismaClient } from "@prisma/client";
import { logger } from "../common/logger";

export const prisma = new PrismaClient({
  log: ["error", "warn"],
});

export async function connectPrisma() {
  try {
    await prisma.$connect();
    logger.info("Prisma connected");
  } catch (err) {
    logger.error({ err }, "Prisma connection error");
    throw err;
  }
}
