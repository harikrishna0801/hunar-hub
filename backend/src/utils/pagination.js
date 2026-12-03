// Safely parses page/limit query params — clamps to sane bounds so
// non-numeric input or absurd limits never reach a raw SQL query.
const parsePagination = (query, { defaultLimit = 20, maxLimit = 100 } = {}) => {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = defaultLimit;
  if (limit > maxLimit) limit = maxLimit;
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

module.exports = { parsePagination };
