const SUPPLIER_STATUSES = Object.freeze(["Active", "Inactive"]);

function buildSupplierWhere(query = {}) {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const status = typeof query.status === "string" ? query.status : "";
  const where = {};

  if (status && !SUPPLIER_STATUSES.includes(status)) {
    return { where: null, error: "Invalid supplier status filter" };
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { supplierCode: { contains: search } },
      { contact: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
    ];
  }

  if (status) where.status = status;
  return { where, error: null };
}

module.exports = { SUPPLIER_STATUSES, buildSupplierWhere };
