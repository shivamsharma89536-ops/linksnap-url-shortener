// src/components/Spinner/Spinner.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Reusable loading spinner built with an SVG ring (no external icon library).
//
// Props:
//   size  – 'sm' | 'md' (default) | 'lg'
//   label – optional text label shown to the right of the ring
//   color – stroke colour (defaults to accent purple)
// ─────────────────────────────────────────────────────────────────────────────

import './Spinner.css';

const Spinner = ({ size = 'md', label = '', color = '#8b5cf6' }) => {
  return (
    <span className={`spinner spinner--${size}`} role="status" aria-label={label || 'Loading'}>
      <svg
        className="spinner__ring"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background track */}
        <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" />
        {/* Animated arc */}
        <circle
          cx="12" cy="12" r="10"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="40 22"
        />
      </svg>

      {label && <span className="spinner__label">{label}</span>}
    </span>
  );
};

export default Spinner;
