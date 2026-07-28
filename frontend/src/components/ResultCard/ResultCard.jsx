// src/components/ResultCard/ResultCard.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Displays the result of a successful URL shortening operation.
//
// Features:
//   • Animated entrance
//   • Short URL display with copy-to-clipboard and open-in-new-tab buttons
//   • QR Code generated client-side via qrcode.react
//   • Original URL display (truncated)
//   • Click count + creation date stats
//   • "Shorten another" reset button
//
// Props:
//   result   – URL object returned from the API
//   onReset  – callback to clear the result and show the form again
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import './ResultCard.css';

/* ── Inline SVG icons ───────────────────────────────────────────────────────── */
const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const IconCopy = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
const IconExternalLink = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);
const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconCheckCircle = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

/* ── Helpers ────────────────────────────────────────────────────────────────── */

/**
 * Formats an ISO date string into a readable short date.
 * e.g. "2026-07-29T03:30:00.000Z" → "Jul 29, 2026"
 */
const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

/* ── Component ──────────────────────────────────────────────────────────────── */
const ResultCard = ({ result, onReset }) => {
  const [copied, setCopied] = useState(false);
  const qrRef = useRef(null);

  const { originalUrl, shortCode, shortUrl, clicks, createdAt } = result;

  /* ── Copy short URL to clipboard ──────────────────────────────────────────── */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      // Revert the button label after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers that deny clipboard access
      const el = document.createElement('textarea');
      el.value = shortUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  /* ── Download QR code as PNG ─────────────────────────────────────────────── */
  const handleDownloadQR = () => {
    // Convert the SVG element to a data URL and trigger a download
    const svgEl = qrRef.current?.querySelector('svg');
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url  = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${shortCode}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="result-card" role="region" aria-label="Shortened URL result">

      {/* ── Success header ────────────────────────────────────────────────────── */}
      <div className="result-card__header">
        <div className="result-card__header-icon" aria-hidden="true">
          <IconCheckCircle />
        </div>
        <div>
          <div className="result-card__header-title">URL shortened successfully!</div>
          <div className="result-card__header-sub">Your link is ready to share.</div>
        </div>
      </div>

      <div className="result-card__body">

        {/* ── Short URL display ──────────────────────────────────────────────── */}
        <div className="result-card__url-row">
          <div className="result-card__url-text">
            <div className="result-card__url-label">Short URL</div>
            <a
              className="result-card__short-link"
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={shortUrl}
            >
              {shortUrl}
            </a>
          </div>
        </div>

        {/* ── Action buttons ─────────────────────────────────────────────────── */}
        <div className="result-card__actions">
          {/* Copy button — switches to "Copied!" for 2 seconds */}
          <button
            id="copy-url-btn"
            className={`result-card__btn result-card__btn--copy${copied ? ' result-card__btn--copied' : ''}`}
            onClick={handleCopy}
            aria-label={copied ? 'Copied!' : 'Copy short URL to clipboard'}
          >
            {copied ? <IconCheck /> : <IconCopy />}
            {copied ? 'Copied!' : 'Copy URL'}
          </button>

          {/* Open in new tab */}
          <a
            id="open-url-btn"
            className="result-card__btn result-card__btn--open"
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open short URL in new tab"
          >
            <IconExternalLink />
            Open URL
          </a>

          {/* Shorten another URL */}
          <button
            id="new-url-btn"
            className="result-card__btn result-card__btn--new"
            onClick={onReset}
            aria-label="Shorten another URL"
          >
            <IconPlus />
            New URL
          </button>
        </div>

        {/* ── Details: original URL + QR code ───────────────────────────────── */}
        <div className="result-card__details">

          {/* Left: original URL + stats */}
          <div className="result-card__original">
            <div className="result-card__original-label">Original URL</div>
            <p className="result-card__original-url" title={originalUrl}>
              {originalUrl}
            </p>

            {/* Stats strip */}
            <div className="result-card__stats">
              <div className="result-card__stat">
                <span className="result-card__stat-value">{clicks ?? 0}</span>
                <span className="result-card__stat-label">Total Clicks</span>
              </div>
              <div className="result-card__stat">
                <span className="result-card__stat-value">{formatDate(createdAt)}</span>
                <span className="result-card__stat-label">Created</span>
              </div>
              <div className="result-card__stat">
                <span className="result-card__stat-value">{shortCode}</span>
                <span className="result-card__stat-label">Short Code</span>
              </div>
            </div>
          </div>

          {/* Right: QR Code */}
          <div className="result-card__qr" ref={qrRef}>
            <div className="result-card__qr-box">
              {/*
                QRCodeSVG from qrcode.react renders a scalable SVG QR code.
                The value is the full short URL so scanning redirects the user.
              */}
              <QRCodeSVG
                value={shortUrl}
                size={120}
                bgColor="#ffffff"
                fgColor="#0d1120"
                level="H"          /* High error correction — survives ~30% damage */
                includeMargin={false}
              />
            </div>
            <div className="result-card__qr-label">Scan QR Code</div>
            <button
              className="result-card__qr-download"
              onClick={handleDownloadQR}
              aria-label="Download QR code as SVG"
            >
              ↓ Download
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ResultCard;
