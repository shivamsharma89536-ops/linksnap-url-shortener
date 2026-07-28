// src/App.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Root component. Owns the application-level state that is shared between
// UrlForm, ResultCard, and AnalyticsTable (lifted state pattern).
//
// State:
//   result        – the shortened URL object returned from the API (or null)
//   analyticsOpen – controls whether the analytics table is shown
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react';
import './App.css';

import Home from './pages/Home';

function App() {
  return <Home />;
}

export default App;
