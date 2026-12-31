function parseDateOnly(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

function buildStockMovementWhere(query = {}) {
  const where = {};

  if (query.type) {
    if (!["IN", "OUT"].includes(query.type)) {
      return { where: null, error: "Stock movement type must be IN or OUT" };
    }
    where.type = query.type;
  }

  if (query.productId) {
    if (typeof query.productId !== "string" || !query.productId.trim()) {
      return { where: null, error: "Invalid product ID filter" };
    }
    where.productId = query.productId.trim();
  }

  const from = query.from ? parseDateOnly(query.from) : null;
  const to = query.to ? parseDateOnly(query.to) : null;

  if ((query.from && !from) || (query.to && !to)) {
    return { where: null, error: "Dates must use the YYYY-MM-DD format" };
  }

  if (from && to && from > to) {
    return { where: null, error: "Start date must not be after end date" };
  }

  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = from;
    if (to) {
      const nextDay = new Date(to);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      where.createdAt.lt = nextDay;
    }
  }

  return { where, error: null };
}

module.exports = { buildStockMovementWhere };
