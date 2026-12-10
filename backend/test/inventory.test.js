const test = require("node:test");
const assert = require("node:assert/strict");
const { getInventoryStatus } = require("../src/utils/inventory");

test("classifies zero stock as out of stock", () => assert.equal(getInventoryStatus(0), "OUT_OF_STOCK"));
test("classifies positive stock below threshold as low stock", () => assert.equal(getInventoryStatus(9), "LOW_STOCK"));
test("classifies threshold stock as available", () => assert.equal(getInventoryStatus(10), "AVAILABLE"));
test("rejects negative and non-integer stock values", () => {
  assert.throws(() => getInventoryStatus(-1), TypeError);
  assert.throws(() => getInventoryStatus(1.5), TypeError);
});
