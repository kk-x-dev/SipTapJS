/**
 * Centralized Error Handler Middleware
 * Catches all errors and returns structured JSON responses.
 * Handles Mongoose-specific errors (validation, cast, duplicate key).
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || "Internal Server Error";

  // ── Mongoose: Bad ObjectId (CastError) ──
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 400;
    message = "Resource not found — invalid ID format";
  }

  // ── Mongoose: Duplicate key (unique constraint violation) ──
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `An account with this ${field} already exists`;
  }

  // ── Mongoose: Validation errors ──
  if (err.name === "ValidationError") {
    statusCode = 400;
    const messages = Object.values(err.errors).map((val) => val.message);
    message = messages.join(". ");
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

export default errorHandler;
