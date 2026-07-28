// server.js
// ─────────────────────────────────────────────────────────────────────────────
// Application entry point.
//
// Responsibilities:
//   1. Connect to MongoDB
//   2. Start the HTTP server on the configured PORT
//   3. Handle uncaught exceptions and unhandled promise rejections so the
//      process shuts down cleanly instead of entering an unknown state.
// ─────────────────────────────────────────────────────────────────────────────

require("dotenv").config(); // Ensure env vars are available before any imports

const app       = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

// ── Uncaught exception guard ───────────────────────────────────────────────
// If synchronous code throws and nothing catches it, log and exit so the
// process manager (PM2, Docker, etc.) can restart the service.
process.on("uncaughtException", (err) => {
  console.error("💥  Uncaught Exception:", err.message);
  console.error(err.stack);
  process.exit(1);
});

// ── Bootstrap ─────────────────────────────────────────────────────────────
const startServer = async () => {
  // Connect to MongoDB first; if it fails, connectDB calls process.exit(1)
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`\n🚀  Server running in ${process.env.NODE_ENV} mode`);
    console.log(`🌍  Listening on: http://localhost:${PORT}`);
    console.log(`📋  Health check: http://localhost:${PORT}/health\n`);
  });

  // ── Unhandled promise rejection guard ─────────────────────────────────
  // Covers async code that rejects without a .catch() or try/catch
  process.on("unhandledRejection", (reason, promise) => {
    console.error("💥  Unhandled Rejection at:", promise);
    console.error("Reason:", reason);
    // Close the HTTP server gracefully before exiting
    server.close(() => {
      process.exit(1);
    });
  });

  // ── Graceful shutdown on SIGTERM (e.g. Docker stop) ───────────────────
  process.on("SIGTERM", () => {
    console.log("📴  SIGTERM received. Shutting down gracefully...");
    server.close(() => {
      console.log("✅  HTTP server closed.");
      process.exit(0);
    });
  });
};

startServer();
