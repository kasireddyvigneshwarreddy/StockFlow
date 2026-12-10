const test = require("node:test");
const assert = require("node:assert/strict");
const { PURCHASE_STATUSES, buildPurchaseWhere } = require("../src/utils/purchaseFilters");

test("returns no purchase filters when query parameters are empty", () => {
  assert.deepEqual(buildPurchaseWhere({}), { where: {}, error: null });
});

test("searches purchase code, supplier name and product name", () => {
  assert.deepEqual(buildPurchaseWhere({ search: "  cable " }), {
    where: {
      OR: [
        { purchaseCode: { contains: "cable" } },
        { supplier: { is: { name: { contains: "cable" } } } },
        { product: { is: { name: { contains: "cable" } } } },
      ],
    },
    error: null,
  });
});

test("combines purchase search with a status filter", () => {
  const result = buildPurchaseWhere({ search: "cable", status: "Ordered" });
  assert.equal(result.error, null);
  assert.equal(result.where.status, "Ordered");
  assert.equal(result.where.OR.length, 3);
});

test("accepts each supported purchase status", () => {
  for (const status of PURCHASE_STATUSES) assert.equal(buildPurchaseWhere({ status }).error, null);
});

test("rejects unsupported purchase status filters", () => {
  assert.deepEqual(buildPurchaseWhere({ status: "Paid" }), {
    where: null,
    error: "Invalid purchase status filter",
  });
});
