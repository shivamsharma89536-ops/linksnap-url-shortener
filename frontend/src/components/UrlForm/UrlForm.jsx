// src/components/UrlForm/UrlForm.jsx
// ─────────────────────────────────────────────────────────────────────────────
// URL input card with:
//   • Long URL field (required)
//   • Optional custom alias field
//   • Client-side validation before hitting the API
//   • Loading state with spinner
//   • Error message display
//
// Props:
//   onSuccess(result) – called with the API result object on success
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react';
import { shortenUrl } from '../../api/api';
import Spinner from '../Spinner/Spinner';
import './UrlForm.css';

/* ── Inline SVG icons (no icon library dependency) ─────────────────────────── */
const IconLink = () => (
  <svg className="url-form__input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const IconTag = () => (
  <svg className="url-form__input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const IconAlertCircle = () => (
  <svg className="url-form__error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const IconZap = () => (
  <svg className="url-form__btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

/* ── Basic URL format check (before hitting the API) ───────────────────────── */
const isValidUrl = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

/* ── Component ─────────────────────────────────────────────────────────────── */
const UrlForm = ({ onSuccess }) => {
  const [originalUrl,  setOriginalUrl]  = useState('');
  const [customAlias,  setCustomAlias]  = useState('');
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [urlError,     setUrlError]     = useState(false); // highlights the input red

  /* ── Client-side validation ──────────────────────────────────────────────── */
  const validate = () => {
    if (!originalUrl.trim()) {
      setError('Please enter a URL to shorten.');
      setUrlError(true);
      return false;
    }
    if (!isValidUrl(originalUrl.trim())) {
      setError('Please enter a valid URL starting with http:// or https://');
      setUrlError(true);
      return false;
    }
    if (customAlias && !/^[a-zA-Z0-9_-]+$/.test(customAlias.trim())) {
      setError('Custom alias may only contain letters, numbers, hyphens, and underscores.');
      return false;
    }
    if (customAlias && customAlias.trim().length < 3) {
      setError('Custom alias must be at least 3 characters long.');
      return false;
    }
    return true;
  };

  /* ── Form submission ─────────────────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setUrlError(false);

    // Run client-side checks first to avoid unnecessary API calls
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await shortenUrl(originalUrl.trim(), customAlias.trim());
      onSuccess(result); // lift the result up to the parent page
      // Reset form on success
      setOriginalUrl('');
      setCustomAlias('');
    } catch (err) {
      // err.message is normalised by the Axios response interceptor in api.js
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ── URL input change handler ────────────────────────────────────────────── */
  const handleUrlChange = (e) => {
    setOriginalUrl(e.target.value);
    // Clear the error highlight as soon as the user starts correcting
    if (urlError) setUrlError(false);
    if (error)    setError('');
  };

  return (
    <form className="url-form" onSubmit={handleSubmit} noValidate>

      {/* ── Long URL field ──────────────────────────────────────────────────── */}
      <div className="url-form__label-group">
        <label className="url-form__label" htmlFor="original-url">
          Paste your long URL
        </label>
      </div>

      <div className="url-form__input-wrapper">
        <IconLink />
        <input
          id="original-url"
          className={`url-form__input${urlError ? ' url-form__input--error' : ''}`}
          type="url"
          value={originalUrl}
          onChange={handleUrlChange}
          placeholder="https://example.com/very/long/url?with=params"
          autoComplete="url"
          spellCheck={false}
          disabled={loading}
          aria-required="true"
          aria-describedby={error ? 'form-error' : undefined}
        />
      </div>

      {/* ── Divider ─────────────────────────────────────────────────────────── */}
      <div className="url-form__divider">
        <div className="url-form__divider-line" />
        <span className="url-form__divider-text">CUSTOMIZE (OPTIONAL)</span>
        <div className="url-form__divider-line" />
      </div>

      {/* ── Custom alias field ───────────────────────────────────────────────── */}
      <div className="url-form__label-group">
        <label className="url-form__label" htmlFor="custom-alias">
          Custom alias
        </label>
        <span className="url-form__badge url-form__badge--optional">optional</span>
      </div>

      <div className="url-form__input-wrapper">
        <IconTag />
        <input
          id="custom-alias"
          className="url-form__input"
          type="text"
          value={customAlias}
          onChange={(e) => setCustomAlias(e.target.value)}
          placeholder="my-cool-link  (min 3 chars, letters / numbers / - / _)"
          spellCheck={false}
          disabled={loading}
          minLength={3}
          maxLength={30}
        />
      </div>

      {/* ── Error message ────────────────────────────────────────────────────── */}
      {error && (
        <div id="form-error" className="url-form__error" role="alert">
          <IconAlertCircle />
          <span className="url-form__error-text">{error}</span>
        </div>
      )}

      {/* ── Submit button ────────────────────────────────────────────────────── */}
      <button
        id="shorten-btn"
        type="submit"
        className="url-form__btn"
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <Spinner size="sm" color="#fff" />
            Shortening…
          </>
        ) : (
          <>
            <IconZap />
            Shorten URL
          </>
        )}
      </button>
    </form>
  );
};

export default UrlForm;
