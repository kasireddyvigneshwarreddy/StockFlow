const { LOW_STOCK_THRESHOLD } = require("../config/inventory");

const STOCK_STATUSES = Object.freeze(["available", "low", "out"]);

function buildProductWhere(query = {}) {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const category = typeof query.category === "string" ? query.category.trim() : "";
  const stockStatus = typeof query.stockStatus === "string" ? query.stockStatus : "";
  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { productCode: { contains: search } },
    ];
  }

  if (category) where.category = category;

  if (stockStatus && !STOCK_STATUSES.includes(stockStatus)) {
    return { where: null, error: "Invalid stockStatus filter" };
  }

  if (stockStatus === "available") where.stock = { gte: LOW_STOCK_THRESHOLD };
  if (stockStatus === "low") where.stock = { gt: 0, lt: LOW_STOCK_THRESHOLD };
  if (stockStatus === "out") where.stock = 0;

  return { where, error: null };
}

module.exports = { STOCK_STATUSES, buildProductWhere };
