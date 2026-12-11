import React, { useEffect, useState } from "react";
import API from "../services/api";
import "../App.css";

function TeacherDashboard() {
  const [studentId, setStudentId] = useState("");
  const [status, setStatus] = useState("present");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Student approval states
  const [pendingStudents, setPendingStudents] = useState([]);
  const [approvalLoading, setApprovalLoading] = useState(true);
  const [processingStudent, setProcessingStudent] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");
  const [approvalError, setApprovalError] = useState("");

  // Fetch pending student requests
  const fetchPendingStudents = async () => {
    setApprovalLoading(true);
    setApprovalError("");

    try {
      const response = await API.get("/approvals/pending");
      setPendingStudents(response.data);
    } catch (err) {
      console.log("Pending students error:", err);
      setApprovalError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load pending student requests."
      );
    } finally {
      setApprovalLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingStudents();
  }, []);

  // Approve or reject a student
  const handleStudentApproval = async (userId, action) => {
    setApprovalMessage("");
    setApprovalError("");
    setProcessingStudent(userId);

    try {
      const response = await API.put(
        `/approvals/${action}/${userId}`
      );

      setApprovalMessage(
        response.data.message ||
        `Student ${action === "approve" ? "approved" : "rejected"} successfully.`
      );

      await fetchPendingStudents();

    } catch (err) {
      console.log("Student approval error:", err);
      setApprovalError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to process this request."
      );
    } finally {
      setProcessingStudent("");
    }
  };

  // Mark attendance
  const markAttendance = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!studentId.trim()) {
      setError("Please enter a Student ID.");
      return;
    }

    setLoading(true);

    try {
      const response = await API.post("/attendance/mark", {
        studentId: studentId.trim(),
        status,
      });

      setMessage(
        response.data.message || "Attendance marked successfully!"
      );

      setStudentId("");

    } catch (err) {
      console.log("Attendance error:", err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to mark attendance. Please check the Student ID and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="teacher-layout">

      <aside className="teacher-sidebar">
        <div className="teacher-logo">
          <span>✦</span> Smart Attendance
        </div>

        <p className="teacher-menu-label">MAIN MENU</p>

        <nav className="teacher-navigation">
          <a href="/teacher" className="teacher-nav-link active">
            ▦ Dashboard
          </a>
          <a href="/teacher" className="teacher-nav-link">
            ♙ Students
          </a>
          <a href="/teacher" className="teacher-nav-link">
            ▣ Mark Attendance
          </a>
          <a href="/teacher" className="teacher-nav-link">
            ▥ Attendance Reports
          </a>
        </nav>

        <div className="teacher-sidebar-bottom">
          <div className="teacher-profile">
            <div className="teacher-avatar">T</div>
            <div>
              <strong>Teacher</strong>
              <small>Teacher Account</small>
            </div>
          </div>

          <button className="teacher-logout" onClick={handleLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="teacher-main">

        <header className="teacher-topbar">
          <div>
            <p>Pages / Teacher</p>
            <h2>Teacher Dashboard</h2>
          </div>
          <span className="teacher-online">● Online</span>
        </header>

        <section className="teacher-welcome">
          <div>
            <span>TEACHER PANEL</span>
            <h1>Welcome Back, Teacher! 👋</h1>
            <p>Manage student attendance quickly and easily.</p>
          </div>
          <div className="teacher-welcome-icon">👨‍🏫</div>
        </section>

        {/* Student Approval Section */}
        <section className="teacher-approval-section">
          <div className="teacher-approval-heading">
            <div>
              <h3>Student Registration Requests</h3>
              <p>Review and approve or reject new student registrations.</p>
            </div>

            <button
              className="teacher-refresh-button"
              onClick={fetchPendingStudents}
              disabled={approvalLoading}
            >
              ↻ Refresh
            </button>
          </div>

          {approvalMessage && (
            <div className="teacher-success">
              {approvalMessage}
            </div>
          )}

          {approvalError && (
            <div className="teacher-error">
              {approvalError}
            </div>
          )}

          {approvalLoading ? (
            <p className="teacher-approval-empty">
              Loading student requests...
            </p>
          ) : pendingStudents.length === 0 ? (
            <p className="teacher-approval-empty">
              No pending student registration requests.
            </p>
          ) : (
            <div className="teacher-approval-list">
              {pendingStudents.map((student) => (
                <div
                  className="teacher-approval-user-card"
                  key={student._id}
                >
                  <div className="teacher-approval-user-info">
                    <div className="teacher-approval-avatar">
                      {student.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h4>{student.name}</h4>
                      <p>{student.email}</p>
                      <span className="teacher-approval-role">
                        STUDENT
                      </span>
                    </div>
                  </div>

                  <div className="teacher-approval-actions">
                    <button
                      className="teacher-approve-button"
                      onClick={() =>
                        handleStudentApproval(student._id, "approve")
                      }
                      disabled={processingStudent !== ""}
                    >
                      {processingStudent === student._id
                        ? "Processing..."
                        : "✓ Approve"}
                    </button>

                    <button
                      className="teacher-reject-button"
                      onClick={() =>
                        handleStudentApproval(student._id, "reject")
                      }
                      disabled={processingStudent !== ""}
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Mark Attendance Section */}
        <section className="teacher-attendance-card">
          <div className="teacher-card-heading">
            <div className="teacher-card-icon">📅</div>
            <div>
              <h3>Mark Student Attendance</h3>
              <p>Enter the student's ID and select attendance status.</p>
            </div>
          </div>

          <form onSubmit={markAttendance}>
            <div className="teacher-form-group">
              <label>Student ID</label>
              <input
                type="text"
                placeholder="Enter Student ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              />
            </div>

            <div className="teacher-form-group">
              <label>Attendance Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
            </div>

            {message && (
              <div className="teacher-success">{message}</div>
            )}

            {error && (
              <div className="teacher-error">{error}</div>
            )}

            <button
              type="submit"
              className="teacher-submit-button"
              disabled={loading}
            >
              {loading ? "Submitting..." : "✓ Mark Attendance"}
            </button>
          </form>
        </section>

        <section className="teacher-info-card">
          <span>🛡️</span>
          <div>
            <h3>Attendance Management</h3>
            <p>
              Make sure you enter the correct student ID before submitting
              attendance records.
            </p>
          </div>
        </section>

        <footer className="teacher-footer">
          © 2026 Smart Attendance Management System
        </footer>

      </main>
    </div>
  );
}

export default TeacherDashboard;