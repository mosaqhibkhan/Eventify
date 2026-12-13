const jwt = require("jsonwebtoken");

const User = require("../models/user");
const AppError = require("../utils/AppError");

const ALGORITHM = "HS256";

function signToken(user, config) {
  return jwt.sign(
    { role: user.role, tv: user.tokenVersion ?? 0 },
    config.jwtSecret,
    {
      subject: String(user._id),
      expiresIn: config.jwtExpiresIn,
      algorithm: ALGORITHM,
    }
  );
}

// Verifies the Bearer token and loads the account it belongs to. Identity comes
// only from the verified token, never from the request body or URL.
async function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "Authentication required. Please log in.");
  }

  let payload;

  try {
    payload = jwt.verify(token, req.app.locals.config.jwtSecret, {
      algorithms: [ALGORITHM],
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new AppError(401, "Your session has expired. Please log in again.");
    }

    throw new AppError(401, "Invalid authentication token. Please log in again.");
  }

  // Re-read the account so deleted users cannot keep using an old token, and
  // so the role and tokenVersion come from the database rather than the token alone.
  const user = await User.findById(payload.sub)
    .select("email role tokenVersion")
    .lean();

  if (!user) {
    throw new AppError(401, "Account no longer exists. Please log in again.");
  }

  if ((payload.tv ?? 0) !== (user.tokenVersion ?? 0)) {
    throw new AppError(401, "Your session has been revoked. Please log in again.");
  }

  req.user = { id: String(user._id), email: user.email, role: user.role };

  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(
        403,
        `This action is only available to ${roles.join(" or ")} accounts.`
      );
    }

    next();
  };
}

module.exports = { signToken, requireAuth, requireRole };
