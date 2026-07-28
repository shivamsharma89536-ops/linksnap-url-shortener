// middleware/rateLimiter.js
// ─────────────────────────────────────────────────────────────────────────────
// Applies rate-limiting to protect the API from abuse and brute-force attacks.
//
// Two limiters are exported:
//   apiLimiter     – applied globally to all /api/* routes
//   shortenLimiter – stricter limit on the POST /api/url/shorten endpoint
// ─────────────────────────────────────────────────────────────────────────────

const rateLimit = require("express-rate-limit");

/**
 * General API rate limiter.
 * Allows up to 100 requests per IP per 15-minute window.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes in milliseconds
  max: 100,                  // maximum requests per window per IP
  standardHeaders: true,     // Return limit info in `RateLimit-*` headers
  legacyHeaders: false,      // Disable the deprecated `X-RateLimit-*` headers
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again after 15 minutes.",
  },
});

/**
 * Stricter rate limiter for the URL-shortening endpoint.
 * Allows up to 20 shortening requests per IP per 15-minute window.
 * This prevents mass URL spamming without harming normal usage.
 */
const shortenLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many URLs shortened from this IP. Please try again after 15 minutes.",
  },
});

module.exports = { apiLimiter, shortenLimiter };
