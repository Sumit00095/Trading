import React, { useState } from "react";
import { Link } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";

const DASHBOARD_URL = process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3002";

function Login() {
  const [user, setUser] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  const redirectToDashboard = (token, userData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    const encodedUser = encodeURIComponent(JSON.stringify(userData));
    window.location.assign(`${DASHBOARD_URL}?token=${encodeURIComponent(token)}&user=${encodedUser}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        user.email,
        user.password
      );
      const token = await userCredential.user.getIdToken();
      const userData = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        name: userCredential.user.displayName || user.email.split("@")[0],
      };
      redirectToDashboard(token, userData);
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError("");
    setDemoLoading(true);
    try {
      const demoUser = {
        uid: "demo-user",
        email: "demo@trading.local",
        name: "Demo Trader",
      };
      redirectToDashboard("demo-token", demoUser);
    } catch (err) {
      setError("Could not start demo session.");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-badge">Trading Terminal</div>
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Sign in to access your Kite trading dashboard</p>
        </div>

        {error && <div className="auth-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="name@example.com"
              value={user.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={user.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="auth-btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Login to Dashboard"}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          type="button"
          className="auth-btn-demo"
          onClick={handleDemoLogin}
          disabled={demoLoading}
        >
          {demoLoading ? "Starting Demo..." : "One-Click Demo Trader"}
        </button>

        <p className="auth-footer-text">
          Don&apos;t have an account? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
