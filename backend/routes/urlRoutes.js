// routes/urlRoutes.js
// ─────────────────────────────────────────────────────────────────────────────
// Defines all URL-management API routes (mounted at /api/url in app.js).
//
// Route map:
//   POST   /api/url/shorten          → shortenUrl   (create a short URL)
//   GET    /api/url/all              → getAllUrls    (list all, paginated)
//   GET    /api/url/stats/:shortCode → getUrlStats  (stats for one short URL)
//   DELETE /api/url/:shortCode       → deleteUrl    (remove a short URL)
//
// The redirect route ( GET /:shortCode ) is registered directly in app.js so
// it sits at the root level, keeping short URLs clean (e.g. /abc123).
// ─────────────────────────────────────────────────────────────────────────────

const express = require("express");

const {
  shortenUrl,
  getUrlStats,
  getAllUrls,
  deleteUrl,
} = require("../controllers/urlController");

const { shortenLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

// ── POST /api/url/shorten ──────────────────────────────────────────────────
// Apply the stricter shortenLimiter to prevent URL-spam abuse
router.post("/shorten", shortenLimiter, shortenUrl);

// ── GET /api/url/all ────────────────────────────────────────────────────────
// Supports optional query params: ?page=1&limit=10
router.get("/all", getAllUrls);

// ── GET /api/url/stats/:shortCode ──────────────────────────────────────────
// Must be defined BEFORE /:shortCode to avoid the param swallowing "stats"
router.get("/stats/:shortCode", getUrlStats);

// ── DELETE /api/url/:shortCode ──────────────────────────────────────────────
router.delete("/:shortCode", deleteUrl);

module.exports = router;
