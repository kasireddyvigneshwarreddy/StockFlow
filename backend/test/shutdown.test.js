const test = require("node:test");
const assert = require("node:assert/strict");
const { createShutdownHandler } = require("../src/utils/shutdown");

function createHarness({ closeError = null, disconnectError = null } = {}) {
  const events = [];
  const server = {
    close(callback) {
      events.push("server.close");
      callback(closeError);
    },
  };
  const prisma = {
    async $disconnect() {
      events.push("prisma.disconnect");
      if (disconnectError) throw disconnectError;
    },
  };
  const logger = {
    info(message) { events.push(message); },
    error(message) { events.push(message); },
  };
  const exitCodes = [];
  const shutdown = createShutdownHandler({
    server,
    prisma,
    logger,
    exit: (code) => exitCodes.push(code),
  });

  return { shutdown, events, exitCodes };
}

test("graceful shutdown closes HTTP before disconnecting Prisma", async () => {
  const { shutdown, events, exitCodes } = createHarness();

  await shutdown("SIGTERM");

  assert.deepEqual(events.slice(1, 3), ["server.close", "prisma.disconnect"]);
  assert.deepEqual(exitCodes, [0]);
});

test("shutdown reports failure and uses a non-zero exit code", async () => {
  const { shutdown, events, exitCodes } = createHarness({
    disconnectError: new Error("database connection failure"),
  });

  await shutdown("SIGINT");

  assert.deepEqual(exitCodes, [1]);
  assert.equal(events.includes("StockFlow API shutdown failed"), true);
});

test("shutdown handles HTTP server close failures", async () => {
  const { shutdown, events, exitCodes } = createHarness({
    closeError: new Error("server close failure"),
  });

  await shutdown("SIGTERM");

  assert.equal(events.includes("prisma.disconnect"), false);
  assert.deepEqual(exitCodes, [1]);
});

test("repeated shutdown signals execute cleanup only once", async () => {
  const { shutdown, events, exitCodes } = createHarness();

  await shutdown("SIGINT");
  await shutdown("SIGTERM");

  assert.equal(events.filter((event) => event === "server.close").length, 1);
  assert.equal(events.filter((event) => event === "prisma.disconnect").length, 1);
  assert.deepEqual(exitCodes, [0]);
});
