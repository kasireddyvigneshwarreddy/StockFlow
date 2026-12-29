function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 5,
  now = Date.now,
  keyGenerator = (req) => req.ip || req.socket?.remoteAddress || "unknown",
} = {}) {
  if (!Number.isSafeInteger(windowMs) || windowMs <= 0) {
    throw new TypeError("windowMs must be a positive safe integer");
  }
  if (!Number.isSafeInteger(max) || max <= 0) {
    throw new TypeError("max must be a positive safe integer");
  }

  const clients = new Map();

  return function rateLimit(req, res, next) {
    const key = String(keyGenerator(req));
    const currentTime = now();
    let record = clients.get(key);

    if (!record || currentTime >= record.resetAt) {
      record = { count: 0, resetAt: currentTime + windowMs };
    }

    record.count += 1;
    clients.set(key, record);

    // Bound memory usage if requests arrive from many distinct client addresses.
    if (clients.size > 10_000) {
      for (const [clientKey, clientRecord] of clients) {
        if (currentTime >= clientRecord.resetAt) clients.delete(clientKey);
      }
      while (clients.size > 10_000) {
        clients.delete(clients.keys().next().value);
      }
    }

    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.max(0, Math.ceil((record.resetAt - currentTime) / 1000));

    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(resetSeconds));

    if (record.count > max) {
      res.setHeader("Retry-After", String(resetSeconds));
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later.",
      });
    }

    return next();
  };
}

module.exports = { createRateLimiter };
