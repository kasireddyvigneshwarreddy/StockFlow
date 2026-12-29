const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const secret = "stockflow-test-secret-with-at-least-32-characters";
process.env.JWT_SECRET = secret;

const prismaPath = require.resolve("../src/config/prisma");
const originalPrismaModule = require.cache[prismaPath];
const fakeUser = {
  id: "user-123",
  name: "Test User",
  email: "test@example.com",
  role: "STAFF",
};
let lookupResult = fakeUser;
let lastLookup;

require.cache[prismaPath] = {
  id: prismaPath,
  filename: prismaPath,
  loaded: true,
  exports: {
    user: {
      findUnique: async (args) => {
        lastLookup = args;
        return lookupResult;
      },
    },
  },
};

const { protect } = require("../src/middleware/authMiddleware");

function invokeProtect(authorization) {
  const req = { headers: { authorization } };
  const response = {
    statusCode: 200,
    body: null,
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

  return protect(req, response, () => {
    nextCalled = true;
  }).then(() => ({ req, response, nextCalled }));
}

test("authentication middleware validates bearer tokens and loads a safe user", async (t) => {
  await t.test("rejects missing and malformed Authorization headers", async () => {
    for (const header of [undefined, "Basic abc", "Bearer ", "Bearer abc extra"]) {
      const { response, nextCalled } = await invokeProtect(header);
      assert.equal(response.statusCode, 401);
      assert.equal(nextCalled, false);
    }
  });

  await t.test("rejects tokens signed with an unexpected algorithm", async () => {
    const token = jwt.sign({ id: fakeUser.id }, secret, { algorithm: "HS512" });
    const { response, nextCalled } = await invokeProtect(`Bearer ${token}`);
    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  await t.test("rejects a token without a string user id", async () => {
    const token = jwt.sign({ role: "ADMIN" }, secret, { algorithm: "HS256" });
    const { response, nextCalled } = await invokeProtect(`Bearer ${token}`);
    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  await t.test("rejects tokens for deleted or unknown users", async () => {
    lookupResult = null;
    const token = jwt.sign({ id: "missing-user" }, secret, { algorithm: "HS256" });
    const { response, nextCalled } = await invokeProtect(`Bearer ${token}`);
    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
    lookupResult = fakeUser;
  });

  await t.test("accepts a valid HS256 token and requests only safe user fields", async () => {
    const token = jwt.sign({ id: fakeUser.id }, secret, { algorithm: "HS256" });
    const { req, response, nextCalled } = await invokeProtect(`Bearer ${token}`);

    assert.equal(response.statusCode, 200);
    assert.equal(nextCalled, true);
    assert.deepEqual(req.user, fakeUser);
    assert.deepEqual(lastLookup.select, {
      id: true,
      name: true,
      email: true,
      role: true,
    });
  });
});

test("restores the original Prisma module cache entry", () => {
  if (originalPrismaModule) {
    require.cache[prismaPath] = originalPrismaModule;
  } else {
    delete require.cache[prismaPath];
  }
});
