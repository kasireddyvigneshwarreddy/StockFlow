const PURCHASE_STATUSES = Object.freeze(["Pending", "Ordered", "Received", "Cancelled"]);

function buildPurchaseWhere(query = {}) {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const status = typeof query.status === "string" ? query.status : "";
  const where = {};

  if (status && !PURCHASE_STATUSES.includes(status)) {
    return { where: null, error: "Invalid purchase status filter" };
  }

  if (search) {
    where.OR = [
      { purchaseCode: { contains: search } },
      { supplier: { is: { name: { contains: search } } } },
      { product: { is: { name: { contains: search } } } },
    ];
  }

  if (status) where.status = status;
  return { where, error: null };
}

module.exports = { PURCHASE_STATUSES, buildPurchaseWhere };
