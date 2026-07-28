// app.js
// ─────────────────────────────────────────────────────────────────────────────
// Express application factory.
//
// Responsibilities:
//   • Load environment variables
//   • Configure middleware (security, CORS, body parsing, rate limiting)
//   • Mount API routes
//   • Mount the root-level redirect handler
//   • Attach the global error handler
//
// server.js imports this module and calls app.listen() so that app.js stays
// free of any I/O concerns (makes unit testing easier).
// ─────────────────────────────────────────────────────────────────────────────

require("dotenv").config(); // Must be the very first thing – loads .env into process.env

const express    = require("express");
const helmet     = require("helmet");
const cors       = require("cors");

const urlRoutes      = require("./routes/urlRoutes");
const { redirectUrl } = require("./controllers/urlController");
const { apiLimiter } = require("./middleware/rateLimiter");
const errorHandler   = require("./middleware/errorHandler");

const app = express();

// ── Security middleware ────────────────────────────────────────────────────
// helmet sets a sensible collection of HTTP security headers
app.use(helmet());

// ── CORS ──────────────────────────────────────────────────────────────────
// Allow requests from the React frontend during development.
// In production, replace the origin with your deployed frontend domain.
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "DELETE"],
    allowedHeaders: ["Content-Type"],
  })
);

// ── Body parsing ───────────────────────────────────────────────────────────
app.use(express.json());           // parse application/json bodies
app.use(express.urlencoded({ extended: false })); // parse URL-encoded form bodies

// ── Global rate limiter ────────────────────────────────────────────────────
// Applied to all /api/* routes. Individual routes may layer on stricter limits.
app.use("/api", apiLimiter);

// ── Health check ───────────────────────────────────────────────────────────
// Quick probe endpoint used by load balancers / monitoring tools
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "URL Shortener API is up and running 🚀",
    timestamp: new Date().toISOString(),
  });
});

// ── API routes ─────────────────────────────────────────────────────────────
// All URL-management endpoints live under /api/url
app.use("/api/url", urlRoutes);

// ── Root-level redirect ────────────────────────────────────────────────────
// This MUST come after all /api/* routes so short codes like "api" don't clash.
// e.g. GET /abc123  → 302 redirect to the original URL
app.get("/:shortCode", redirectUrl);

// ── 404 fallback ───────────────────────────────────────────────────────────
// Catch-all for any route that hasn't been matched above
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ── Global error handler ───────────────────────────────────────────────────
// Must be the last middleware registered – Express identifies it by its 4 args
app.use(errorHandler);

module.exports = app;
