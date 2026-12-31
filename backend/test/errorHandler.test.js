const test = require("node:test");
const assert = require("node:assert/strict");
const { errorHandler, resolveErrorResponse } = require("../src/middleware/errorHandler");

test("maps known Prisma errors to stable client responses", () => {
  assert.deepEqual(resolveErrorResponse({ code: "P2002" }), {
    status: 409,
    message: "A record with this unique value already exists",
  });
  assert.deepEqual(resolveErrorResponse({ code: "P2025" }), {
    status: 404,
    message: "The requested record was not found",
  });
});

test("preserves safe client errors but hides internal exception messages", () => {
  assert.deepEqual(resolveErrorResponse({ status: 400, message: "Invalid request body" }), {
    status: 400,
    message: "Invalid request body",
  });
  assert.deepEqual(resolveErrorResponse({ status: 503, message: "database password leaked" }), {
    status: 503,
    message: "Internal server error",
  });
  assert.deepEqual(resolveErrorResponse(new Error("private SQL details")), {
    status: 500,
    message: "Internal server error",
  });
});

test("sanitizes malformed and oversized JSON parser errors", () => {
  assert.deepEqual(resolveErrorResponse({ type: "entity.parse.failed", message: "private payload snippet" }), {
    status: 400,
    message: "Request body contains invalid JSON",
  });
  assert.deepEqual(resolveErrorResponse({ type: "entity.too.large", message: "private payload snippet" }), {
    status: 413,
    message: "Request body exceeds the 1 MB limit",
  });
});

test("rejects invalid HTTP status values", () => {
  for (const status of [200, 399, 600, NaN, "not-a-status"]) {
    assert.deepEqual(resolveErrorResponse({ status, message: "unsafe" }), {
      status: 500,
      message: "Internal server error",
    });
  }
});

test("error middleware returns a request ID and sanitized payload", () => {
  const originalError = console.error;
  let logged;
  console.error = (message, details) => { logged = { message, details }; };

  try {
    const response = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    };

    errorHandler(
      Object.assign(new Error("sensitive query value"), { status: 500 }),
      { requestId: "request-123" },
      response,
      () => assert.fail("next should not be called")
    );

    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, {
      success: false,
      message: "Internal server error",
      requestId: "request-123",
    });
    assert.equal(logged.details.requestId, "request-123");
    assert.equal("message" in logged.details, false);
  } finally {
    console.error = originalError;
  }
});

test("delegates errors after response headers have been sent", () => {
  let forwarded;
  const response = { headersSent: true };

  errorHandler(new Error("late failure"), {}, response, (error) => {
    forwarded = error;
  });

  assert.equal(forwarded.message, "late failure");
});
