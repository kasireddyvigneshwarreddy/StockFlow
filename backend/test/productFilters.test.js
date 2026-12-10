const test = require("node:test");
const assert = require("node:assert/strict");
const { STOCK_STATUSES, buildProductWhere } = require("../src/utils/productFilters");

test("returns an empty filter when no query filters are supplied", () => {
  assert.deepEqual(buildProductWhere({}), { where: {}, error: null });
});

test("trims search and category values and searches both product fields", () => {
  assert.deepEqual(buildProductWhere({ search: "  cable  ", category: "  Accessories " }), {
    where: {
      OR: [
        { name: { contains: "cable" } },
        { productCode: { contains: "cable" } },
      ],
      category: "Accessories",
    },
    error: null,
  });
});

test("builds the available stock range filter", () => {
  assert.deepEqual(buildProductWhere({ stockStatus: "available" }), {
    where: { stock: { gte: 10 } },
    error: null,
  });
});

test("builds the low stock range filter without including out-of-stock products", () => {
  assert.deepEqual(buildProductWhere({ stockStatus: "low" }), {
    where: { stock: { gt: 0, lt: 10 } },
    error: null,
  });
});

test("builds the exact out-of-stock filter", () => {
  assert.deepEqual(buildProductWhere({ stockStatus: "out" }), {
    where: { stock: 0 },
    error: null,
  });
});

test("rejects unsupported stock status values", () => {
  for (const stockStatus of ["Low", "empty", "available ", 0]) {
    const result = buildProductWhere({ stockStatus });
    if (typeof stockStatus === "string" && stockStatus === "available ") {
      assert.equal(result.error, "Invalid stockStatus filter");
    } else if (stockStatus !== 0) {
      assert.equal(result.error, "Invalid stockStatus filter");
    } else {
      assert.equal(result.error, null);
    }
  }
});

test("exposes immutable supported stock statuses", () => {
  assert.deepEqual(STOCK_STATUSES, ["available", "low", "out"]);
  assert.equal(Object.isFrozen(STOCK_STATUSES), true);
});
