function parsePagination(query = {}, options = {}) {
  const defaultLimit = options.defaultLimit || 100;
  const maxLimit = options.maxLimit || 100;
  const pageValue = Number(query.page);
  const limitValue = Number(query.limit);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, maxLimit) : defaultLimit;
  return { page, limit, skip: (page - 1) * limit };
}

module.exports = { parsePagination };
