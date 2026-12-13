const AppError = require("../utils/AppError");

function notFound(req, res) {
  res.status(404).json({ message: "Route not found." });
}

// Clients only ever see messages written for them. Unexpected errors are logged
// on the server and reported to the client as a generic 500.
// Express recognises error handlers by their four arguments, so `next` must stay.
function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must be valid JSON." });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large." });
  }

  if (err.name === "CastError" || err.name === "ValidationError") {
    return res.status(400).json({ message: "Request contains invalid data." });
  }

  console.error(err);

  return res.status(500).json({
    message: "Something went wrong on our side. Please try again later.",
  });
}

module.exports = { notFound, errorHandler };
