// src/components/AnalyticsTable/AnalyticsTable.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Collapsible analytics dashboard showing all shortened URLs.
//
// Features:
//   • Toggle show/hide panel
//   • Fetches paginated data from GET /api/url/all on open or refresh
//   • Per-row: copy, open, delete actions
//   • Pagination controls (prev / next)
//   • Loading, error, and empty states
//
// Props:  none — self-contained data fetching
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react';
import { getAllUrls, deleteUrl } from '../../api/api';
import Spinner from '../Spinner/Spinner';
import './AnalyticsTable.css';

/* ── Inline SVG icons ───────────────────────────────────────────────────────── */
const IconBarChart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" /><line x1="2" y1="20" x2="22" y2="20" />
  </svg>
);
const IconChevronDown = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const IconRefresh = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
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
    <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);
const IconTrash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);
const IconInbox = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);
const IconAlertTriangle = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

/* ── Helper ─────────────────────────────────────────────────────────────────── */
const formatDate = (isoString) =>
  isoString
    ? new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—';

const LIMIT = 8; // rows per page

/* ── Component ──────────────────────────────────────────────────────────────── */
const AnalyticsTable = () => {
  const [open,        setOpen]        = useState(false);
  const [urls,        setUrls]        = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [refreshing,  setRefreshing]  = useState(false);
  const [error,       setError]       = useState('');
  const [page,        setPage]        = useState(1);
  const [totalPages,  setTotalPages]  = useState(1);
  const [total,       setTotal]       = useState(0);
  const [copiedId,    setCopiedId]    = useState(null); // tracks which row's copy was clicked

  /* ── Fetch data ──────────────────────────────────────────────────────────── */
  const fetchUrls = useCallback(async (currentPage, isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const data = await getAllUrls(currentPage, LIMIT);
      setUrls(data.data);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch whenever the panel opens or the page number changes
  useEffect(() => {
    if (open) fetchUrls(page);
  }, [open, page, fetchUrls]);

  /* ── Toggle panel ────────────────────────────────────────────────────────── */
  const handleToggle = () => {
    setOpen((prev) => !prev);
    // Reset to page 1 on each open so data is fresh
    if (!open) setPage(1);
  };

  /* ── Copy short URL ──────────────────────────────────────────────────────── */
  const handleCopy = async (url) => {
    try {
      await navigator.clipboard.writeText(url.shortUrl);
      setCopiedId(url.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch { /* silent fail */ }
  };

  /* ── Delete URL ──────────────────────────────────────────────────────────── */
  const handleDelete = async (shortCode) => {
    if (!window.confirm(`Delete short code "${shortCode}"? This cannot be undone.`)) return;
    try {
      await deleteUrl(shortCode);
      // Re-fetch to reflect deletion; step back a page if last item on page was deleted
      const newPage = urls.length === 1 && page > 1 ? page - 1 : page;
      setPage(newPage);
      fetchUrls(newPage, true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="analytics" aria-label="URL analytics">

      {/* ── Collapsible toggle button ────────────────────────────────────────── */}
      <button
        id="analytics-toggle-btn"
        className="analytics__toggle"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls="analytics-panel"
      >
        <span className="analytics__toggle-left">
          <IconBarChart />
          Analytics Dashboard
          {total > 0 && (
            <span className="analytics__toggle-count">{total} URLs</span>
          )}
        </span>
        <IconChevronDown
          className={`analytics__toggle-chevron${open ? ' analytics__toggle-chevron--open' : ''}`}
        />
      </button>

      {/* ── Collapsible panel ────────────────────────────────────────────────── */}
      {open && (
        <div id="analytics-panel" className="analytics__panel" role="region">

          {/* Panel header */}
          <div className="analytics__panel-header">
            <span className="analytics__panel-title">
              All shortened URLs — {total} total
            </span>
            <button
              className={`analytics__refresh-btn${refreshing ? ' analytics__refresh-btn--spinning' : ''}`}
              onClick={() => fetchUrls(page, true)}
              disabled={refreshing}
              aria-label="Refresh analytics data"
            >
              <IconRefresh />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {/* ── Loading state ──────────────────────────────────────────────────── */}
          {loading && (
            <div className="analytics__state">
              <Spinner size="lg" label="Loading URLs…" />
            </div>
          )}

          {/* ── Error state ────────────────────────────────────────────────────── */}
          {!loading && error && (
            <div className="analytics__state analytics__state--error" role="alert">
              <IconAlertTriangle />
              <p>{error}</p>
            </div>
          )}

          {/* ── Empty state ────────────────────────────────────────────────────── */}
          {!loading && !error && urls.length === 0 && (
            <div className="analytics__state">
              <IconInbox />
              <p>No URLs shortened yet. <br /> Use the form above to create your first short link!</p>
            </div>
          )}

          {/* ── Data table ─────────────────────────────────────────────────────── */}
          {!loading && !error && urls.length > 0 && (
            <>
              <div className="analytics__table-wrapper">
                <table className="analytics__table" aria-label="Shortened URLs list">
                  <thead>
                    <tr>
                      <th className="analytics__col-original" scope="col">Original URL</th>
                      <th className="analytics__col-short"    scope="col">Short URL</th>
                      <th className="analytics__col-clicks"   scope="col">Clicks</th>
                      <th className="analytics__col-date"     scope="col">Created</th>
                      <th className="analytics__col-actions"  scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {urls.map((url) => (
                      <tr key={url.id}>
                        {/* Original URL — truncated */}
                        <td className="analytics__col-original">
                          <span
                            className="analytics__cell-truncate"
                            title={url.originalUrl}
                          >
                            {url.originalUrl}
                          </span>
                        </td>

                        {/* Short URL — clickable */}
                        <td className="analytics__col-short">
                          <a
                            className="analytics__short-link analytics__cell-truncate"
                            href={url.shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={url.shortUrl}
                          >
                            {url.shortCode}
                          </a>
                        </td>

                        {/* Clicks badge */}
                        <td className="analytics__col-clicks">
                          <span className="analytics__clicks-badge">{url.clicks}</span>
                        </td>

                        {/* Creation date */}
                        <td className="analytics__col-date">
                          {formatDate(url.createdAt)}
                        </td>

                        {/* Row actions */}
                        <td className="analytics__col-actions">
                          <div className="analytics__row-actions">
                            {/* Copy */}
                            <button
                              className="analytics__icon-btn"
                              onClick={() => handleCopy(url)}
                              title="Copy short URL"
                              aria-label={`Copy short URL for ${url.shortCode}`}
                            >
                              {copiedId === url.id ? <IconBarChart /> : <IconCopy />}
                            </button>

                            {/* Open in new tab */}
                            <a
                              className="analytics__icon-btn"
                              href={url.shortUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open URL"
                              aria-label={`Open ${url.shortCode}`}
                            >
                              <IconExternalLink />
                            </a>

                            {/* Delete */}
                            <button
                              className="analytics__icon-btn analytics__icon-btn--delete"
                              onClick={() => handleDelete(url.shortCode)}
                              title="Delete this URL"
                              aria-label={`Delete ${url.shortCode}`}
                            >
                              <IconTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ── Pagination ──────────────────────────────────────────────────── */}
              {totalPages > 1 && (
                <div className="analytics__pagination">
                  <button
                    className="analytics__page-btn"
                    onClick={() => setPage((p) => p - 1)}
                    disabled={page <= 1}
                    aria-label="Previous page"
                  >
                    ← Prev
                  </button>
                  <span className="analytics__page-info">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    className="analytics__page-btn"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= totalPages}
                    aria-label="Next page"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
};

export default AnalyticsTable;
