const test = require("node:test");
const assert = require("node:assert/strict");
const { buildSaleWhere } = require("../src/utils/saleFilters");

test("returns no sale filters when query parameters are empty", () => {
  assert.deepEqual(buildSaleWhere({}), { where: {}, error: null });
});

test("searches sale code, customer details and related product name", () => {
  assert.deepEqual(buildSaleWhere({ search: "  cable " }), {
    where: {
      OR: [
        { saleCode: { contains: "cable" } },
        { customerName: { contains: "cable" } },
        { customerPhone: { contains: "cable" } },
        { product: { is: { name: { contains: "cable" } } } },
      ],
    },
    error: null,
  });
});

test("combines text search with payment status", () => {
  const result = buildSaleWhere({ search: "cable", paymentStatus: "Pending" });
  assert.equal(result.error, null);
  assert.equal(result.where.paymentStatus, "Pending");
  assert.equal(result.where.OR.length, 4);
});

test("accepts each supported payment status", () => {
  for (const paymentStatus of ["Paid", "Pending", "Refunded"]) {
    assert.equal(buildSaleWhere({ paymentStatus }).error, null);
  }
});

test("rejects unsupported payment status filters", () => {
  assert.deepEqual(buildSaleWhere({ paymentStatus: "Overdue" }), {
    where: null,
    error: "Invalid payment status filter",
  });
});
