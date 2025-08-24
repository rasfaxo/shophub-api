import { app } from "./app";
import { env } from "./config/env";
import { connectPrisma } from "./config/prisma";
import { logger } from "./common/logger";

async function start() {
  try {
    await connectPrisma();
    const port = parseInt(env.PORT, 10);
    app.listen(port, () => {
      logger.info(`HTTP server listening on port ${port}`);
    });
  } catch (err) {
    logger.error({ err }, "Startup failure");
    process.exit(1);
  }
}

start();
