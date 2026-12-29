const test = require("node:test");
const assert = require("node:assert/strict");
const {
  PAYMENT_TRANSITIONS,
  canTransitionPaymentStatus,
} = require("../src/utils/paymentTransitions");

test("allows pending payments to become paid", () => {
  assert.equal(canTransitionPaymentStatus("Pending", "Paid"), true);
});

test("allows paid sales to be refunded", () => {
  assert.equal(canTransitionPaymentStatus("Paid", "Refunded"), true);
});

test("treats repeated status updates as idempotent", () => {
  for (const status of ["Pending", "Paid", "Refunded"]) {
    assert.equal(canTransitionPaymentStatus(status, status), true);
  }
});

test("rejects skipping payment states or reversing completed states", () => {
  assert.equal(canTransitionPaymentStatus("Pending", "Refunded"), false);
  assert.equal(canTransitionPaymentStatus("Paid", "Pending"), false);
  assert.equal(canTransitionPaymentStatus("Refunded", "Paid"), false);
  assert.equal(canTransitionPaymentStatus("Refunded", "Pending"), false);
});

test("rejects unknown and malformed payment states", () => {
  assert.equal(canTransitionPaymentStatus("Unknown", "Paid"), false);
  assert.equal(canTransitionPaymentStatus("Pending", "unknown"), false);
  assert.equal(canTransitionPaymentStatus(null, "Paid"), false);
});

test("payment transition definitions are immutable", () => {
  assert.equal(Object.isFrozen(PAYMENT_TRANSITIONS), true);
  for (const transitions of Object.values(PAYMENT_TRANSITIONS)) {
    assert.equal(Object.isFrozen(transitions), true);
  }
});
