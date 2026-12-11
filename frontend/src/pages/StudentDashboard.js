import React, { useEffect, useState } from "react";
import API from "../services/api";
import "../App.css";

function StudentDashboard() {
const [attendance, setAttendance] = useState(0);
const [attendanceData, setAttendanceData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
const loggedStudent = JSON.parse(localStorage.getItem("user"));

if (!loggedStudent) {
  setError("Please log in to view your attendance.");
  setLoading(false);
  return;
}

const studentId = loggedStudent._id || loggedStudent.id;

if (!studentId) {
  setError("Student information not found.");
  setLoading(false);
  return;
}

const fetchAttendance = async () => {
  try {
    const response = await API.get(
      `/attendance/percentage/${studentId}`
    );

    setAttendanceData(response.data);
    setAttendance(Number(response.data.percentage || 0));
    setError("");
  } catch (err) {
    console.error("Attendance error:", err);
    setError(
      err.response?.data?.message ||
      "Unable to load attendance information."
    );
  } finally {
    setLoading(false);
  }
};

fetchAttendance();

const interval = setInterval(fetchAttendance, 5000);

return () => clearInterval(interval);

}, []);

const handleLogout = () => {
localStorage.removeItem("token");
localStorage.removeItem("user");
window.location.href = "/";
};

const student = JSON.parse(localStorage.getItem("user") || "{}");

const getAttendanceStatus = () => {
if (attendance >= 75) return "Good Standing";
return "Low Attendance";
};

return (
<div className="student-layout">

  {/* Sidebar */}
  <aside className="student-sidebar">
    <div className="student-logo">
      <span>✦</span> Smart Attendance
    </div>

    <p className="student-menu-label">MAIN MENU</p>

    <nav className="student-navigation">
      <a href="/student" className="student-nav-link active">
        ▦ Dashboard
      </a>
      <a href="/student" className="student-nav-link">
        ▣ My Attendance
      </a>
      <a href="/student" className="student-nav-link">
        ♙ My Profile
      </a>
    </nav>

    <div className="student-sidebar-bottom">
      <div className="student-profile">
        <div className="student-avatar">
          {(student.name || "S").charAt(0).toUpperCase()}
        </div>
        <div>
          <strong>{student.name || "Student"}</strong>
          <small>Student Account</small>
        </div>
      </div>

      <button className="student-logout" onClick={handleLogout}>
        ↪ Logout
      </button>
    </div>
  </aside>

  {/* Main Content */}
  <main className="student-main">

    <header className="student-topbar">
      <div>
        <p>Pages / Student</p>
        <h2>Student Dashboard</h2>
      </div>
      <span className="student-online">● Attendance Monitor</span>
    </header>

    <section className="student-welcome">
      <div>
        <span>STUDENT PANEL</span>
        <h1>Welcome Back, {student.name || "Student"}! 👋</h1>
        <p>Keep track of your attendance and academic progress.</p>
      </div>
      <div className="student-welcome-icon">🎓</div>
    </section>

    {error && (
      <div className="student-error">{error}</div>
    )}

    <section className="student-stats-grid">

      <div className="student-stat-card">
        <div className="student-stat-heading">
          <span>Attendance Percentage</span>
          <span>📊</span>
        </div>

        <h2>{loading ? "—" : `${attendance.toFixed(1)}%`}</h2>

        <div className="student-progress-track">
          <div
            className="student-progress-fill"
            style={{
              width: `${Math.min(100, Math.max(0, attendance))}%`,
            }}
          ></div>
        </div>

        <p>Your overall attendance</p>
      </div>

      <div className="student-stat-card">
        <div className="student-stat-heading">
          <span>Attendance Status</span>
          <span>🛡️</span>
        </div>

        <h2 className={attendance >= 75 ? "student-good" : "student-low"}>
          {loading ? "—" : getAttendanceStatus()}
        </h2>

        <p>
          {loading
            ? "Checking your status..."
            : attendance >= 75
            ? "You are meeting the 75% requirement."
            : "You need to improve your attendance."}
        </p>
      </div>

      <div className="student-stat-card">
        <div className="student-stat-heading">
          <span>Classes Attended</span>
          <span>📚</span>
        </div>

        <h2>
          {loading ? "—" : attendanceData?.present ?? 0}
        </h2>

        <p>Total classes: {loading ? "—" : attendanceData?.total ?? 0}</p>
      </div>

    </section>

    <section className="student-details-card">
      <div className="student-details-icon">📅</div>
      <div>
        <h3>Attendance Overview</h3>
        <p>
          Your attendance information is refreshed automatically.
          Maintain at least 75% attendance to meet the required threshold.
        </p>
      </div>
    </section>

    <footer className="student-footer">
      © 2026 Smart Attendance Management System
    </footer>

  </main>
</div>

);
}

export default StudentDashboard;