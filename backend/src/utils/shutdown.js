function createShutdownHandler({ server, prisma, logger = console, exit = (code) => process.exit(code) }) {
  let shutdownStarted = false;

  return async function shutdown(signal) {
    if (shutdownStarted) return;
    shutdownStarted = true;

    logger.info(`Received ${signal}; closing the HTTP server`);

    try {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });

      await prisma.$disconnect();
      logger.info("StockFlow API shutdown completed");
      exit(0);
    } catch (error) {
      logger.error("StockFlow API shutdown failed", {
        name: typeof error.name === "string" ? error.name : "Error",
      });
      exit(1);
    }
  };
}

module.exports = { createShutdownHandler };
