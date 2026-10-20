const { rateLimit } = require("express-rate-limit");

const DEFAULT_LIMITS = {
  login: { windowMs: 15 * 60 * 1000, limit: 20 },
  signup: { windowMs: 60 * 60 * 1000, limit: 20 },
};

function buildLimiter({ windowMs, limit }, message) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message },
  });
}

// Limits are per client IP. Behind a proxy, set TRUST_PROXY so req.ip is the
// real client address rather than the proxy's.
function createAuthLimiters(overrides = {}) {
  return {
    login: buildLimiter(
      { ...DEFAULT_LIMITS.login, ...overrides.login },
      "Too many login attempts. Please wait a few minutes and try again."
    ),
    signup: buildLimiter(
      { ...DEFAULT_LIMITS.signup, ...overrides.signup },
      "Too many accounts created from this network. Please try again later."
    ),
  };
}

module.exports = { createAuthLimiters };
