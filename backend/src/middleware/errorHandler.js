const PRISMA_ERRORS = Object.freeze({
  P2002: Object.freeze({ status: 409, message: "A record with this unique value already exists" }),
  P2003: Object.freeze({ status: 409, message: "This record is referenced by other records and cannot be removed" }),
  P2025: Object.freeze({ status: 404, message: "The requested record was not found" }),
});

function resolveErrorResponse(error) {
  if (error && error.type === "entity.parse.failed") {
    return { status: 400, message: "Request body contains invalid JSON" };
  }

  if (error && error.type === "entity.too.large") {
    return { status: 413, message: "Request body exceeds the 1 MB limit" };
  }

  const mapped = error && PRISMA_ERRORS[error.code];
  if (mapped) return mapped;

  const candidate = Number(error && (error.status || error.statusCode));
  if (Number.isInteger(candidate) && candidate >= 400 && candidate <= 599) {
    return {
      status: candidate,
      message: candidate >= 500
        ? "Internal server error"
        : (typeof error.message === "string" && error.message ? error.message : "Request failed"),
    };
  }

  return { status: 500, message: "Internal server error" };
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const response = resolveErrorResponse(error);

  // Avoid logging raw exception messages: database errors can contain values
  // from user requests. Keep only diagnostic identifiers and the request ID.
  console.error("API request failed", {
    requestId: req.requestId,
    name: typeof error.name === "string" ? error.name : "Error",
    code: typeof error.code === "string" ? error.code : undefined,
    status: response.status,
  });

  return res.status(response.status).json({
    success: false,
    message: response.message,
    requestId: req.requestId,
  });
}

module.exports = { errorHandler, resolveErrorResponse };
