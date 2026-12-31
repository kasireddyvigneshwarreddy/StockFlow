function validateJsonObjectBody(req, res, next) {
  if (!["POST", "PUT", "PATCH"].includes(req.method)) {
    return next();
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Request body must be a JSON object",
      requestId: req.requestId,
    });
  }

  return next();
}

module.exports = validateJsonObjectBody;
