import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../App.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await API.post("/auth/register", {
        name,
        email,
        password,
        role,
      });

      setMessage(
        response.data.message ||
        "Registration request submitted successfully. Please wait for approval."
      );

      setName("");
      setEmail("");
      setPassword("");
      setRole("student");

      setTimeout(() => {
        navigate("/");
      }, 3000);

    } catch (err) {
      console.log("Registration error:", err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="login-wrapper">

        {/* Left Brand Section */}
        <div className="login-brand-panel">
          <div className="brand-content">
            <div className="brand-icon">✦</div>

            <h1>Advanced Digital Attendance System (ADAS)</h1>

            <p>
              Join our digital campus and experience
              smarter attendance management.
            </p>

            <div className="brand-features">
              <div>✓ Easy registration</div>
              <div>✓ Track your attendance</div>
              <div>✓ Access your dashboard</div>
            </div>
          </div>

          <div className="brand-decoration decoration-one"></div>
          <div className="brand-decoration decoration-two"></div>
        </div>

        {/* Right Register Section */}
        <div className="login-form-panel">
          <div className="login-form-content">

            <span className="welcome-label">GET STARTED</span>

            <h2>Create Account</h2>

            <p className="login-subtitle">
              Register as a student or teacher to continue.
            </p>

            <form onSubmit={handleRegister}>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Select Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>

              <div className="form-group">
                <label>Password</label>

                <div className="password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />

                  <span
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    role="button"
                    tabIndex={0}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setShowPassword(!showPassword);
                      }
                    }}
                  >
                    {showPassword ? "🙈" : "👁"}
                  </span>
                </div>
              </div>

              {message && (
                <div className="login-success">{message}</div>
              )}

              {error && (
                <div className="login-error">{error}</div>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Submitting Request..." : "Create Account"}
              </button>

            </form>

            <p className="login-register">
              Already have an account? <Link to="/">Login here</Link>
            </p>

            <div className="login-footer">
              Smart Attendance Management System
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;