import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../App.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "teacher") {
        navigate("/teacher");
      } else if (user.role === "student") {
        navigate("/student");
      } else {
        setError("Invalid user role");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="login-wrapper">

        <div className="login-brand-panel">
          <div className="brand-content">
            <div className="brand-icon">✦</div>
            <h1>Smart Attendance</h1>
            <h2>Manage attendance.<br />Simplify education.</h2>
            <p>
              A smarter way to manage student attendance,
              monitor performance and streamline academic workflows.
            </p>

            <div className="brand-features">
              <span>✓ Real-time Attendance Tracking</span>
              <span>✓ Smart Analytics & Reports</span>
              <span>✓ QR & Face Recognition</span>
            </div>
          </div>
          <div className="brand-decoration"></div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-content">
            <div className="welcome-label">WELCOME BACK</div>
            <h2>Sign in to your account</h2>
            <p className="login-subtitle">
              Enter your details to continue.
            </p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && <div className="login-error">{error}</div>}

              <button type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>

            <div className="login-register">
              Don't have an account? <Link to="/register">Create account</Link>
            </div>

            <div className="login-footer">
              © 2026 Smart Attendance System
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;