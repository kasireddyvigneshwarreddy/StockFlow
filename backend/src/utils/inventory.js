const { LOW_STOCK_THRESHOLD } = require("../config/inventory");

function getInventoryStatus(stock) {
  if (!Number.isSafeInteger(stock) || stock < 0) {
    throw new TypeError("Stock must be a non-negative safe integer");
  }
  if (stock === 0) return "OUT_OF_STOCK";
  if (stock < LOW_STOCK_THRESHOLD) return "LOW_STOCK";
  return "AVAILABLE";
}

module.exports = { getInventoryStatus };
