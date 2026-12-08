import React, { useEffect, useState } from "react";
import api, { LANDING_URL } from "../api";

function ProtectedRoute({ children }) {
  const [ready, setReady] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    const urlUser = params.get("user");

    if (urlToken) {
      localStorage.setItem("token", urlToken);
      if (urlUser) {
        try {
          localStorage.setItem("user", decodeURIComponent(urlUser));
        } catch (_e) {
          localStorage.setItem("user", urlUser);
        }
      }
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const token = localStorage.getItem("token");
    setHasToken(Boolean(token));
    setReady(true);
  }, []);

  const handleDemoLogin = async () => {
    try {
      setDemoLoading(true);
      const res = await api.post("/demo-login");
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setHasToken(true);
    } catch (err) {
      alert(err.response?.data?.message || "Could not connect to backend API.");
    } finally {
      setDemoLoading(false);
    }
  };

  if (!ready) return null;

  if (!hasToken) {
    return (
      <div className="auth-gate">
        <div className="auth-gate-card">
          <img src="/logo.svg" alt="Kite Logo" style={{ width: 48, marginBottom: 12 }} />
          <h2>Kite Trading Terminal</h2>
          <p>Sign in with your account or launch an instant demo session to trade.</p>
          <div className="auth-gate-actions">
            <a href={`${LANDING_URL}/login`} className="btn btn-blue">
              Go to Login
            </a>
            <button
              type="button"
              className="btn btn-green"
              onClick={handleDemoLogin}
              disabled={demoLoading}
            >
              {demoLoading ? "Starting Demo..." : "One-Click Demo Trader"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
