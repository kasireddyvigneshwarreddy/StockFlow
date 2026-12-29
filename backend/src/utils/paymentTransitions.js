const PAYMENT_TRANSITIONS = Object.freeze({
  Pending: Object.freeze(["Paid"]),
  Paid: Object.freeze(["Refunded"]),
  Refunded: Object.freeze([]),
});

function canTransitionPaymentStatus(currentStatus, nextStatus) {
  if (currentStatus === nextStatus) return true;
  return Object.prototype.hasOwnProperty.call(PAYMENT_TRANSITIONS, currentStatus) &&
    Object.prototype.hasOwnProperty.call(PAYMENT_TRANSITIONS, nextStatus) &&
    PAYMENT_TRANSITIONS[currentStatus].includes(nextStatus);
}

module.exports = { PAYMENT_TRANSITIONS, canTransitionPaymentStatus };
