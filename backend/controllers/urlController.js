// controllers/urlController.js
// ─────────────────────────────────────────────────────────────────────────────
// All URL-related business logic lives here (Controller layer in MVC).
//
// Exported handlers:
//   shortenUrl   – POST /api/url/shorten
//   redirectUrl  – GET  /:shortCode
//   getUrlStats  – GET  /api/url/stats/:shortCode
//   getAllUrls   – GET  /api/url/all
//   deleteUrl    – DELETE /api/url/:shortCode
// ─────────────────────────────────────────────────────────────────────────────

const validUrl = require("valid-url");
const { nanoid } = require("nanoid");

const Url         = require("../models/Url");
const asyncHandler = require("../middleware/asyncHandler");

// ── Helper ─────────────────────────────────────────────────────────────────
/**
 * Creates an AppError-compatible plain Error with an HTTP status code attached.
 * Avoids a full custom class for brevity while still being descriptive.
 *
 * @param {string} message    - Human-readable error description
 * @param {number} statusCode - HTTP status code to send
 * @returns {Error}
 */
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ── Controller: POST /api/url/shorten ──────────────────────────────────────
/**
 * Shortens a URL.
 *
 * Request body:
 *   {
 *     originalUrl: string  (required) – the URL to shorten
 *     customAlias: string  (optional) – preferred short code
 *   }
 *
 * Response 201:
 *   { success, data: { originalUrl, shortCode, shortUrl, clicks, createdAt } }
 *
 * Possible errors:
 *   400 – missing / invalid URL, alias too short / contains illegal chars
 *   409 – custom alias already taken
 */
const shortenUrl = asyncHandler(async (req, res, next) => {
  const { originalUrl, customAlias } = req.body;

  // ── 1. Validate originalUrl ────────────────────────────────────────────
  if (!originalUrl) {
    return next(createError("originalUrl is required", 400));
  }

  // valid-url returns the uri string on success, undefined on failure
  if (!validUrl.isWebUri(originalUrl)) {
    return next(
      createError(
        "Invalid URL. Please provide a valid http or https URL.",
        400
      )
    );
  }

  // ── 2. Resolve the short code ──────────────────────────────────────────
  let shortCode;

  if (customAlias) {
    // Sanitise: allow only alphanumeric characters and hyphens/underscores
    const aliasRegex = /^[a-zA-Z0-9_-]+$/;

    if (customAlias.length < 3) {
      return next(createError("Custom alias must be at least 3 characters long.", 400));
    }

    if (customAlias.length > 30) {
      return next(createError("Custom alias must not exceed 30 characters.", 400));
    }

    if (!aliasRegex.test(customAlias)) {
      return next(
        createError(
          "Custom alias may only contain letters, numbers, hyphens (-) and underscores (_).",
          400
        )
      );
    }

    // Check if this alias is already taken
    const existing = await Url.findOne({ shortCode: customAlias });
    if (existing) {
      return next(
        createError(`The alias "${customAlias}" is already in use. Please choose another.`, 409)
      );
    }

    shortCode = customAlias;
  } else {
    // Auto-generate a unique short code.
    // nanoid is cryptographically random and URL-safe.
    const codeLength = parseInt(process.env.SHORT_CODE_LENGTH, 10) || 6;

    // Collision guard: regenerate if the code already exists in the DB
    let attempts = 0;
    do {
      shortCode = nanoid(codeLength);
      attempts++;
      if (attempts > 10) {
        // Extremely unlikely, but guard against infinite loops
        return next(createError("Could not generate a unique short code. Please try again.", 500));
      }
    } while (await Url.findOne({ shortCode }));
  }

  // ── 3. Persist to MongoDB ──────────────────────────────────────────────
  const url = await Url.create({ originalUrl, shortCode });

  // ── 4. Return the created resource ────────────────────────────────────
  res.status(201).json({
    success: true,
    data: {
      id:          url._id,
      originalUrl: url.originalUrl,
      shortCode:   url.shortCode,
      shortUrl:    url.shortUrl,   // built by the virtual field on the model
      clicks:      url.clicks,
      createdAt:   url.createdAt,
    },
  });
});

// ── Controller: GET /:shortCode ─────────────────────────────────────────────
/**
 * Redirects the client to the original URL for the given short code.
 * Increments the click counter atomically using findOneAndUpdate.
 *
 * Response 301: Permanent redirect to originalUrl
 *
 * Possible errors:
 *   404 – short code not found
 */
const redirectUrl = asyncHandler(async (req, res, next) => {
  const { shortCode } = req.params;

  // Atomically increment clicks and return the updated document
  const url = await Url.findOneAndUpdate(
    { shortCode },
    { $inc: { clicks: 1 } },
    { new: true } // return the document AFTER the update
  );

  if (!url) {
    return next(createError(`Short URL "${shortCode}" not found.`, 404));
  }

  // 301 = Permanent redirect (browsers cache this; use 302 for analytics tracking)
  // Using 302 here so click counts remain accurate on repeated visits
  res.redirect(302, url.originalUrl);
});

// ── Controller: GET /api/url/stats/:shortCode ───────────────────────────────
/**
 * Returns statistics for a specific short code without redirecting.
 *
 * Response 200:
 *   { success, data: { originalUrl, shortCode, shortUrl, clicks, createdAt, updatedAt } }
 *
 * Possible errors:
 *   404 – short code not found
 */
const getUrlStats = asyncHandler(async (req, res, next) => {
  const { shortCode } = req.params;

  const url = await Url.findOne({ shortCode });

  if (!url) {
    return next(createError(`No URL found with short code "${shortCode}".`, 404));
  }

  res.status(200).json({
    success: true,
    data: {
      id:          url._id,
      originalUrl: url.originalUrl,
      shortCode:   url.shortCode,
      shortUrl:    url.shortUrl,
      clicks:      url.clicks,
      createdAt:   url.createdAt,
      updatedAt:   url.updatedAt,
    },
  });
});

// ── Controller: GET /api/url/all ────────────────────────────────────────────
/**
 * Returns all shortened URLs sorted by most recent first.
 * Supports basic pagination via query params: ?page=1&limit=10
 *
 * Response 200:
 *   { success, count, totalPages, currentPage, data: [...] }
 */
const getAllUrls = asyncHandler(async (req, res) => {
  const page  = Math.max(parseInt(req.query.page,  10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100); // cap at 100
  const skip  = (page - 1) * limit;

  const [urls, total] = await Promise.all([
    Url.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("originalUrl shortCode clicks createdAt"),
    Url.countDocuments(),
  ]);

  res.status(200).json({
    success:     true,
    count:       urls.length,
    total,
    totalPages:  Math.ceil(total / limit),
    currentPage: page,
    data:        urls.map((u) => ({
      id:          u._id,
      originalUrl: u.originalUrl,
      shortCode:   u.shortCode,
      shortUrl:    u.shortUrl,
      clicks:      u.clicks,
      createdAt:   u.createdAt,
    })),
  });
});

// ── Controller: DELETE /api/url/:shortCode ──────────────────────────────────
/**
 * Deletes a shortened URL by its short code.
 *
 * Response 200:
 *   { success, message }
 *
 * Possible errors:
 *   404 – short code not found
 */
const deleteUrl = asyncHandler(async (req, res, next) => {
  const { shortCode } = req.params;

  const url = await Url.findOneAndDelete({ shortCode });

  if (!url) {
    return next(createError(`No URL found with short code "${shortCode}".`, 404));
  }

  res.status(200).json({
    success: true,
    message: `Short URL "${shortCode}" has been deleted successfully.`,
  });
});

module.exports = {
  shortenUrl,
  redirectUrl,
  getUrlStats,
  getAllUrls,
  deleteUrl,
};
