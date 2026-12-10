function parsePagination(query = {}, options = {}) {
  const defaultLimit = options.defaultLimit || 100;
  const maxLimit = options.maxLimit || 100;
  const pageValue = Number(query.page);
  const limitValue = Number(query.limit);
  const pageIsValid = Number.isSafeInteger(pageValue) && pageValue > 0;
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0
    ? Math.min(limitValue, maxLimit)
    : defaultLimit;

  // Keep the calculated database offset within JavaScript's safe integer range.
  const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / limit) + 1;
  const page = pageIsValid ? Math.min(pageValue, maxPage) : 1;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

module.exports = { parsePagination };
