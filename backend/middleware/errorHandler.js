// middleware/errorHandler.js
// ─────────────────────────────────────────────────────────────────────────────
// Centralised Express error-handling middleware.
//
// Any controller/route that calls next(error) (or throws inside an async
// handler wrapped with asyncHandler) will end up here.
//
// The middleware:
//   1. Normalises the HTTP status code.
//   2. Formats a consistent JSON error envelope.
//   3. Hides stack traces in production for security.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Global Express error handler.
 *
 * @param {Error}    err  - The error object (may carry a .statusCode property)
 * @param {Request}  req  - Express request
 * @param {Response} res  - Express response
 * @param {Function} next - Express next (required by Express for 4-arg handlers)
 */
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  // Determine the HTTP status code to send back.
  // Fall back to 500 if the error doesn't carry one or if a 200 somehow slips in.
  const statusCode = err.statusCode && err.statusCode !== 200
    ? err.statusCode
    : res.statusCode !== 200
    ? res.statusCode
    : 500;

  // Build the error response envelope
  const response = {
    success: false,
    message: err.message || "Internal Server Error",
  };

  // Include stack trace only in development to avoid leaking internals
  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
