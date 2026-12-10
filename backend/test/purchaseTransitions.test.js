const test = require("node:test");
const assert = require("node:assert/strict");
const {
  PURCHASE_STATUSES,
  ALLOWED_TRANSITIONS,
  isPurchaseStatus,
  canTransitionPurchaseStatus,
} = require("../src/utils/purchaseTransitions");

test("recognizes only supported purchase lifecycle states", () => {
  for (const status of PURCHASE_STATUSES) assert.equal(isPurchaseStatus(status), true);
  for (const status of ["", "Created", "received", null, undefined, 42]) {
    assert.equal(isPurchaseStatus(status), false);
  }
});

test("allows Pending purchases to be ordered or cancelled", () => {
  assert.equal(canTransitionPurchaseStatus("Pending", "Ordered"), true);
  assert.equal(canTransitionPurchaseStatus("Pending", "Cancelled"), true);
  assert.equal(canTransitionPurchaseStatus("Pending", "Received"), false);
});

test("allows Ordered purchases to be received or cancelled", () => {
  assert.equal(canTransitionPurchaseStatus("Ordered", "Received"), true);
  assert.equal(canTransitionPurchaseStatus("Ordered", "Cancelled"), true);
  assert.equal(canTransitionPurchaseStatus("Ordered", "Pending"), false);
});

test("received and cancelled purchases are terminal states", () => {
  for (const terminal of ["Received", "Cancelled"]) {
    for (const next of PURCHASE_STATUSES) {
      assert.equal(canTransitionPurchaseStatus(terminal, next), false);
    }
  }
});

test("rejects unknown current and next states", () => {
  assert.equal(canTransitionPurchaseStatus("Unknown", "Received"), false);
  assert.equal(canTransitionPurchaseStatus("Pending", "Unknown"), false);
});

test("transition definitions are immutable", () => {
  assert.equal(Object.isFrozen(ALLOWED_TRANSITIONS), true);
  for (const transitions of Object.values(ALLOWED_TRANSITIONS)) {
    assert.equal(Object.isFrozen(transitions), true);
  }
});
