const PAYMENT_STATUSES = Object.freeze(["Paid", "Pending", "Refunded"]);
const INITIAL_PAYMENT_STATUSES = Object.freeze(["Paid", "Pending"]);

function isPaymentStatus(status) {
  return PAYMENT_STATUSES.includes(status);
}

function isInitialPaymentStatus(status) {
  return INITIAL_PAYMENT_STATUSES.includes(status);
}

module.exports = {
  PAYMENT_STATUSES,
  INITIAL_PAYMENT_STATUSES,
  isPaymentStatus,
  isInitialPaymentStatus,
};
