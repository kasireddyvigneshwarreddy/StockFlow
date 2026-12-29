const test = require("node:test");
const assert = require("node:assert/strict");
const { createRateLimiter } = require("../src/middleware/rateLimiter");

function invoke(middleware, ip = "127.0.0.1") {
  const headers = {};
  const response = {
    statusCode: 200,
    body: null,
    setHeader(name, value) {
      headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextCalled = false;

  middleware({ ip }, response, () => {
    nextCalled = true;
  });

  return { response, headers, nextCalled };
}

test("rate limiter allows requests up to the configured limit", () => {
  const limiter = createRateLimiter({ max: 2, windowMs: 60_000, now: () => 1_000 });

  const first = invoke(limiter);
  const second = invoke(limiter);

  assert.equal(first.nextCalled, true);
  assert.equal(second.nextCalled, true);
  assert.equal(second.headers["RateLimit-Remaining"], "0");
});

test("rate limiter rejects requests over the limit with retry information", () => {
  const limiter = createRateLimiter({ max: 1, windowMs: 30_000, now: () => 5_000 });

  invoke(limiter);
  const blocked = invoke(limiter);

  assert.equal(blocked.nextCalled, false);
  assert.equal(blocked.response.statusCode, 429);
  assert.equal(blocked.headers["Retry-After"], "30");
  assert.equal(blocked.response.body.success, false);
});

test("rate limiter resets a client's count after the window expires", () => {
  let currentTime = 10_000;
  const limiter = createRateLimiter({
    max: 1,
    windowMs: 1_000,
    now: () => currentTime,
  });

  invoke(limiter);
  assert.equal(invoke(limiter).response.statusCode, 429);

  currentTime += 1_000;
  assert.equal(invoke(limiter).nextCalled, true);
});

test("rate limiter tracks client addresses independently", () => {
  const limiter = createRateLimiter({ max: 1, windowMs: 60_000, now: () => 1_000 });

  invoke(limiter, "192.0.2.1");
  const otherClient = invoke(limiter, "192.0.2.2");

  assert.equal(otherClient.nextCalled, true);
});

test("rate limiter rejects invalid configuration", () => {
  assert.throws(() => createRateLimiter({ max: 0 }), TypeError);
  assert.throws(() => createRateLimiter({ windowMs: -1 }), TypeError);
});
