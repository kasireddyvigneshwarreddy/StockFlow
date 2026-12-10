const { PAYMENT_STATUSES } = require("./paymentStatus");

function buildSaleWhere(query = {}) {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const paymentStatus = typeof query.paymentStatus === "string" ? query.paymentStatus : "";
  const where = {};

  if (paymentStatus && !PAYMENT_STATUSES.includes(paymentStatus)) {
    return { where: null, error: "Invalid payment status filter" };
  }

  if (search) {
    where.OR = [
      { saleCode: { contains: search } },
      { customerName: { contains: search } },
      { customerPhone: { contains: search } },
      { product: { is: { name: { contains: search } } } },
    ];
  }

  if (paymentStatus) where.paymentStatus = paymentStatus;
  return { where, error: null };
}

module.exports = { buildSaleWhere };
