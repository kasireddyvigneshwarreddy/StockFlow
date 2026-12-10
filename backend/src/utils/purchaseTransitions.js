const PURCHASE_STATUSES = Object.freeze(["Pending", "Ordered", "Received", "Cancelled"]);

const ALLOWED_TRANSITIONS = Object.freeze({
  Pending: Object.freeze(["Ordered", "Cancelled"]),
  Ordered: Object.freeze(["Received", "Cancelled"]),
  Received: Object.freeze([]),
  Cancelled: Object.freeze([]),
});

function isPurchaseStatus(status) {
  return PURCHASE_STATUSES.includes(status);
}

function canTransitionPurchaseStatus(currentStatus, nextStatus) {
  return isPurchaseStatus(currentStatus) &&
    isPurchaseStatus(nextStatus) &&
    ALLOWED_TRANSITIONS[currentStatus].includes(nextStatus);
}

module.exports = {
  PURCHASE_STATUSES,
  ALLOWED_TRANSITIONS,
  isPurchaseStatus,
  canTransitionPurchaseStatus,
};
