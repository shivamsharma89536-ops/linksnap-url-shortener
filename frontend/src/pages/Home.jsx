import { useState } from "react";
import "../App.css";

import UrlForm from "../components/UrlForm/UrlForm";
import ResultCard from "../components/ResultCard/ResultCard";
import AnalyticsTable from "../components/AnalyticsTable/AnalyticsTable";

const Home = () => {
  const [result, setResult] = useState(null);

  const handleSuccess = (data) => {
    setResult(data);
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app__header">
        <div className="app__logo">
          <div className="app__logo-icon">🔗</div>
          <span className="app__logo-name">LinkSnap</span>
        </div>

        <span className="app__nav-badge">v1.0</span>
      </header>

      {/* Main */}
      <main className="app__main">

        <section className="dashboard-hero">
          <h1>URL Shortener Dashboard</h1>

          <p>
            Shorten long URLs, generate QR codes and monitor click analytics
            from one simple dashboard.
          </p>
        </section>

        <section className="dashboard-grid">

          <div className="dashboard-panel">
            <UrlForm onSuccess={handleSuccess} />
          </div>

          <div className="dashboard-panel">
            {result ? (
              <ResultCard
                result={result}
                onReset={handleReset}
              />
            ) : (
              <div className="dashboard-placeholder">
                <h3>Your shortened URL will appear here</h3>

                <p>
                  Create a short URL using the form on the left. You can copy
                  it, open it, download the QR code and monitor its analytics.
                </p>
              </div>
            )}
          </div>

        </section>

        <AnalyticsTable />

      </main>

      <footer className="app__footer">
        Built with React • Node.js • Express • MongoDB
      </footer>

    </div>
  );
};

export default Home;