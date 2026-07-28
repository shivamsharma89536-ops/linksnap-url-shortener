// middleware/asyncHandler.js
// ─────────────────────────────────────────────────────────────────────────────
// A higher-order function that wraps async route handlers so unhandled promise
// rejections are automatically forwarded to Express's error pipeline via next().
//
// Without this wrapper every async controller would need its own try/catch
// block. With it, controllers stay clean and focused on business logic.
//
// Usage:
//   router.post("/shorten", asyncHandler(urlController.shortenUrl));
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Wraps an async Express route handler and forwards any rejection to next().
 *
 * @param  {Function} fn - An async (req, res, next) route handler
 * @returns {Function}   - A standard Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
