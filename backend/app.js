const express = require("express");
const cors = require("cors");

const { createRouter } = require("./routes");
const { createAuthLimiters } = require("./middleware/rateLimit");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// Builds the Express app without connecting to MongoDB or listening on a port,
// so tests can create an app with their own configuration.
function createApp(config, { rateLimits } = {}) {
  const app = express();

  app.locals.config = config;

  app.disable("x-powered-by");

  if (config.trustProxy > 0) {
    app.set("trust proxy", config.trustProxy);
  }

  app.use(
    cors({
      // Requests without an Origin header (curl, server-to-server) are not
      // subject to CORS. Browser requests from unlisted origins get no CORS
      // headers, so the browser blocks the response.
      origin(origin, callback) {
        callback(null, !origin || config.corsOrigins.includes(origin));
      },
      allowedHeaders: ["Content-Type", "Authorization"],
      methods: ["GET", "POST"],
    })
  );

  app.use(express.json({ limit: "10kb" }));

  app.use(createRouter(createAuthLimiters(rateLimits)));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
