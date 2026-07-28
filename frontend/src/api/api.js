// src/api/api.js
// ─────────────────────────────────────────────────────────────────────────────
// Centralised Axios instance and API helper functions.
// All components import from here — never call axios directly in components.
//
// Base URL is read from Vite's VITE_API_BASE_URL env variable so the same
// build can be pointed at different backends without code changes.
// ─────────────────────────────────────────────────────────────────────────────

import axios from 'axios';

/* ── Axios instance ────────────────────────────────────────────────────────── */
const api = axios.create({
  // Falls back to localhost:5000 for local development
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds — fail fast rather than hang forever
});

/* ── Request interceptor ───────────────────────────────────────────────────── */
// Good place to attach auth tokens in the future (e.g. Bearer JWT)
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

/* ── Response interceptor ──────────────────────────────────────────────────── */
// Normalises the error shape so every .catch() in the app receives the same
// { message } object regardless of whether it was a network error or HTTP 4xx/5xx.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||   // structured API error
      error.message ||                   // axios / network error
      'Something went wrong. Please try again.';

    return Promise.reject(new Error(message));
  }
);

/* ── API helpers ───────────────────────────────────────────────────────────── */

/**
 * Shorten a URL, optionally with a custom alias.
 *
 * @param {string} originalUrl  - The full URL to shorten
 * @param {string} [customAlias] - Optional preferred short code
 * @returns {Promise<Object>}   - The created URL document from the API
 */
export const shortenUrl = async (originalUrl, customAlias = '') => {
  const payload = { originalUrl };
  if (customAlias.trim()) payload.customAlias = customAlias.trim();

  const response = await api.post('/api/url/shorten', payload);
  return response.data.data; // unwrap the { success, data } envelope
};

/**
 * Fetch statistics for a single short code.
 *
 * @param {string} shortCode
 * @returns {Promise<Object>}
 */
export const getUrlStats = async (shortCode) => {
  const response = await api.get(`/api/url/stats/${shortCode}`);
  return response.data.data;
};

/**
 * Fetch a paginated list of all shortened URLs.
 *
 * @param {number} [page=1]
 * @param {number} [limit=10]
 * @returns {Promise<Object>} - { data, total, totalPages, currentPage }
 */
export const getAllUrls = async (page = 1, limit = 10) => {
  const response = await api.get('/api/url/all', { params: { page, limit } });
  return response.data; // includes pagination metadata
};

/**
 * Delete a shortened URL by its short code.
 *
 * @param {string} shortCode
 * @returns {Promise<Object>}
 */
export const deleteUrl = async (shortCode) => {
  const response = await api.delete(`/api/url/${shortCode}`);
  return response.data;
};

export default api;
