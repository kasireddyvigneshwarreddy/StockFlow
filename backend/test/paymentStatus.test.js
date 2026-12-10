const test = require("node:test");
const assert = require("node:assert/strict");
const {
  PAYMENT_STATUSES,
  INITIAL_PAYMENT_STATUSES,
  isPaymentStatus,
  isInitialPaymentStatus,
} = require("../src/utils/paymentStatus");

test("accepts all supported payment statuses", () => {
  for (const status of PAYMENT_STATUSES) assert.equal(isPaymentStatus(status), true);
});

test("rejects unsupported or malformed payment statuses", () => {
  for (const status of ["", "paid", "Overdue", "Refund", null, undefined, 1]) {
    assert.equal(isPaymentStatus(status), false);
  }
});

test("new sales can start only as Paid or Pending", () => {
  assert.deepEqual(INITIAL_PAYMENT_STATUSES, ["Paid", "Pending"]);
  assert.equal(isInitialPaymentStatus("Paid"), true);
  assert.equal(isInitialPaymentStatus("Pending"), true);
  assert.equal(isInitialPaymentStatus("Refunded"), false);
});

test("payment status constants are immutable", () => {
  assert.equal(Object.isFrozen(PAYMENT_STATUSES), true);
  assert.equal(Object.isFrozen(INITIAL_PAYMENT_STATUSES), true);
});
