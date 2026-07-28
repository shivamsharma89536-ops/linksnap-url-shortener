// models/Url.js
// ─────────────────────────────────────────────────────────────────────────────
// Mongoose schema & model for a shortened URL document.
//
// Fields:
//   originalUrl  – the full URL the user wants to shorten (required, validated)
//   shortCode    – the unique 6-character (or custom) identifier
//   clicks       – total redirect count (auto-incremented on each visit)
//   createdAt    – managed automatically by Mongoose timestamps option
// ─────────────────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema(
  {
    /** The full original URL submitted by the user */
    originalUrl: {
      type: String,
      required: [true, "Original URL is required"],
      trim: true,
    },

    /**
     * The unique short code used in the redirect path.
     * Can be the auto-generated nanoid value or a custom alias provided by
     * the user. Indexed with a unique constraint for fast lookups.
     */
    shortCode: {
      type: String,
      required: [true, "Short code is required"],
      unique: true,
      trim: true,
      minlength: [3, "Short code must be at least 3 characters"],
      maxlength: [30, "Short code must not exceed 30 characters"],
    },

    /** Number of times this short URL has been visited / redirected */
    clicks: {
      type: Number,
      default: 0,
      min: [0, "Clicks cannot be negative"],
    },
  },
  {
    /**
     * timestamps: true → Mongoose automatically adds:
     *   createdAt – date the document was first inserted
     *   updatedAt – date the document was last modified
     */
    timestamps: true,
  }
);

// ── Indexes ────────────────────────────────────────────────────────────────────
// shortCode already has a unique index from the schema definition above.
// Add an index on originalUrl so we can quickly check for duplicates.
urlSchema.index({ originalUrl: 1 });

// ── Virtual ───────────────────────────────────────────────────────────────────
/**
 * Convenience virtual that builds the full short URL string.
 * Requires BASE_URL env variable to be set.
 * Used in controller responses so we never hard-code the host.
 */
urlSchema.virtual("shortUrl").get(function () {
  return `${process.env.BASE_URL}/${this.shortCode}`;
});

// Make virtuals visible when the document is serialised to JSON / plain object
urlSchema.set("toJSON", { virtuals: true });
urlSchema.set("toObject", { virtuals: true });

const Url = mongoose.model("Url", urlSchema);

module.exports = Url;
