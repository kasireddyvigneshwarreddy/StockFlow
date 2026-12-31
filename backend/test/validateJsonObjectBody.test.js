const test = require("node:test");
const assert = require("node:assert/strict");
const validateJsonObjectBody = require("../src/middleware/validateJsonObjectBody");

function createResponse() {
  return {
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
}

test("accepts object payloads for write requests", () => {
  const response = createResponse();
  let nextCalled = false;

  validateJsonObjectBody(
    { method: "POST", body: { name: "Keyboard" } },
    response,
    () => { nextCalled = true; }
  );

  assert.equal(nextCalled, true);
  assert.equal(response.body, undefined);
});

test("rejects null, arrays and primitive payloads for write requests", () => {
  for (const body of [null, [], "invalid", 42]) {
    const response = createResponse();
    let nextCalled = false;

    validateJsonObjectBody(
      { method: "POST", body, requestId: "req-123" },
      response,
      () => { nextCalled = true; }
    );

    assert.equal(nextCalled, false);
    assert.equal(response.statusCode, 400);
    assert.deepEqual(response.body, {
      success: false,
      message: "Request body must be a JSON object",
      requestId: "req-123",
    });
  }
});

test("does not require a body for read and delete requests", () => {
  for (const method of ["GET", "DELETE"]) {
    let nextCalled = false;
    validateJsonObjectBody({ method }, createResponse(), () => { nextCalled = true; });
    assert.equal(nextCalled, true);
  }
});
