const bcrypt = require("bcrypt");

const User = require("../models/user");
const AppError = require("../utils/AppError");
const { signToken } = require("../middleware/auth");
const { publicUser } = require("../utils/serializers");
const { validateSignup, validateLogin } = require("../utils/validation");

const SALT_ROUNDS = 10;

// Compared against when the email is unknown, so a failed login takes about the
// same time whether or not the account exists.
const DUMMY_HASH = bcrypt.hashSync("eventify-timing-placeholder", SALT_ROUNDS);

const INVALID_LOGIN = "Invalid email, password, or account type.";

function authResponse(user, config, message) {
  const safeUser = publicUser(user);

  return {
    message,
    token: signToken(user, config),
    user: safeUser,
    // Kept at the top level for compatibility with the existing frontend
    email: safeUser.email,
    role: safeUser.role,
  };
}

async function signup(req, res) {
  const { email, password, role } = validateSignup(req.body);

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  let user;

  try {
    user = await User.create({ email, password: hashedPassword, role });
  } catch (error) {
    // The unique index on email is the real guard; it also covers two signups racing
    if (error.code === 11000) {
      throw new AppError(409, "An account with this email already exists.");
    }
    throw error;
  }

  res
    .status(201)
    .json(authResponse(user, req.app.locals.config, "Signup successful"));
}

async function login(req, res) {
  const { email, password, role } = validateLogin(req.body);

  const user = await User.findOne({ email })
    .select("email password role tokenVersion")
    .lean();

  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.password : DUMMY_HASH
  );

  // One message for every failure: unknown email, wrong password or wrong
  // account type. Clients cannot use it to discover which emails are registered.
  if (!user || !passwordMatches || (role && user.role !== role)) {
    throw new AppError(401, INVALID_LOGIN);
  }

  res.json(authResponse(user, req.app.locals.config, "Login successful"));
}

async function logoutAll(req, res) {
  await User.updateOne(
    { _id: req.user.id },
    { $inc: { tokenVersion: 1 } }
  );

  res.json({ message: "Logged out of all devices." });
}

module.exports = { signup, login, logoutAll };
