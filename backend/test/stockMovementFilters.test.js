const test = require("node:test");
const assert = require("node:assert/strict");
const { buildStockMovementWhere } = require("../src/utils/stockMovementFilters");

test("filters stock movements by movement type and product", () => {
  assert.deepEqual(buildStockMovementWhere({ type: "OUT", productId: " product-1 " }), {
    where: { type: "OUT", productId: "product-1" },
    error: null,
  });
});

test("uses inclusive calendar dates for the requested range", () => {
  const result = buildStockMovementWhere({ from: "2026-12-01", to: "2026-12-31" });

  assert.equal(result.error, null);
  assert.equal(result.where.createdAt.gte.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(result.where.createdAt.lt.toISOString(), "2027-01-01T00:00:00.000Z");
});

test("supports an open-ended date range", () => {
  const result = buildStockMovementWhere({ from: "2026-12-15" });
  assert.deepEqual(result.where.createdAt, {
    gte: new Date("2026-12-15T00:00:00.000Z"),
  });
});

test("rejects unsupported movement types and malformed dates", () => {
  assert.match(buildStockMovementWhere({ type: "TRANSFER" }).error, /must be IN or OUT/);
  assert.match(buildStockMovementWhere({ from: "2026-02-30" }).error, /YYYY-MM-DD/);
  assert.match(buildStockMovementWhere({ to: "not-a-date" }).error, /YYYY-MM-DD/);
  assert.match(buildStockMovementWhere({ from: "2026-12-20", to: "2026-12-01" }).error, /must not be after/);
});
