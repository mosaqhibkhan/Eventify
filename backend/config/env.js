const path = require("path");

// Load backend/.env (if present) regardless of the directory node was started from.
// Variables already set by the host (e.g. Render dashboard) take precedence.
require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
  quiet: true,
});

const DEFAULT_DEV_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"];

class ConfigError extends Error {}

function required(name) {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new ConfigError(
      `Missing required environment variable ${name}. ` +
        "Set it in backend/.env for local development or in your hosting provider's dashboard."
    );
  }

  return value.trim();
}

function loadConfig() {
  const nodeEnv = process.env.NODE_ENV || "development";
  const isProduction = nodeEnv === "production";

  const jwtSecret = required("JWT_SECRET");

  if (jwtSecret.length < 32) {
    throw new ConfigError("JWT_SECRET must be at least 32 characters long.");
  }

  const corsOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

  if (isProduction && corsOrigins.length === 0) {
    throw new ConfigError(
      "CORS_ORIGINS must list the trusted frontend origin(s) in production."
    );
  }

  const rawMaxDailyReports = process.env.MAX_DAILY_REPORTS;
  const maxDailyReports =
    rawMaxDailyReports !== undefined && rawMaxDailyReports.trim() !== ""
      ? Number(rawMaxDailyReports)
      : 5;

  if (!Number.isInteger(maxDailyReports) || maxDailyReports < 1) {
    throw new ConfigError("MAX_DAILY_REPORTS must be a positive integer.");
  }

  return {
    nodeEnv,
    isProduction,
    port: Number(process.env.PORT) || 5000,
    mongoUri: required("MONGO_URI"),
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "2h",
    corsOrigins: corsOrigins.length > 0 ? corsOrigins : DEFAULT_DEV_ORIGINS,
    // Number of reverse proxies in front of the app (Render uses one).
    trustProxy: Number(process.env.TRUST_PROXY || 0),
    maxDailyReports,
  };
}

module.exports = { loadConfig, ConfigError };
