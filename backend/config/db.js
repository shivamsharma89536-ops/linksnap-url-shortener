// config/db.js
// ─────────────────────────────────────────────────────────────────────────────
// Establishes and manages the MongoDB connection via Mongoose.
// Exits the process on unrecoverable connection errors so the server never
// runs in a broken state.
// ─────────────────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the URI stored in MONGO_URI env variable.
 * Uses recommended Mongoose connection options for production safety.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(
      `✅  MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`
    );
  } catch (error) {
    console.error(`❌  MongoDB connection error: ${error.message}`);
    // Exit with failure code so the process manager (PM2 / Docker) can restart
    process.exit(1);
  }
};

module.exports = connectDB;
