const MAX_DATABASE_INT = 2_147_483_647;

function parseDatabaseInteger(value, { min = 0, max = MAX_DATABASE_INT } = {}) {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && value.trim() === "") return null;

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

function parsePositiveAmount(value) {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && value.trim() === "") return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function calculateLineTotal(quantity, unitPrice) {
  if (!Number.isSafeInteger(quantity) || quantity <= 0 ||
      !Number.isFinite(unitPrice) || unitPrice <= 0) {
    return null;
  }

  const total = quantity * unitPrice;
  return Number.isFinite(total) && total > 0 ? total : null;
}

module.exports = {
  MAX_DATABASE_INT,
  parseDatabaseInteger,
  parsePositiveAmount,
  calculateLineTotal,
};
