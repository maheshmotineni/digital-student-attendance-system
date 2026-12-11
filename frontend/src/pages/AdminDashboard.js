import React, { useEffect, useState } from "react";
import API from "../services/api";
import "../App.css";
function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    attendance: 0,
  });
  const [users, setUsers] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [analytics, setAnalytics] = useState({
    total: 0,
    present: 0,
    absent: 0,
    attendanceRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [processingUser, setProcessingUser] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");
  const [approvalError, setApprovalError] = useState("");
  // Fetch dashboard statistics
  const fetchStats = async () => {
    try {
      const response = await API.get("/admin/stats");
      setStats((previous) => ({
        ...previous,
        ...response.data,
      }));
      setError("");
    } catch (err) {
      console.log("Dashboard error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };
  // Fetch all registered users
  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const response = await API.get("/admin/users");
      setUsers(response.data);
      setUsersError("");
    } catch (err) {
      console.log("Users error:", err);
      setUsersError(
        err.response?.data?.message ||
        "Unable to load user details."
      );
    } finally {
      setUsersLoading(false);
    }
  };
  // Fetch all attendance records
  const fetchAttendance = async () => {
    try {
      setAttendanceLoading(true);
      const response = await API.get("/attendance/all");
      setAttendanceRecords(response.data);
      setAttendanceError("");
    } catch (err) {
      console.log("Attendance error:", err);
      setAttendanceError(
        err.response?.data?.message ||
        "Unable to load attendance records."
      );
    } finally {
      setAttendanceLoading(false);
    }
  };
  // Fetch analytics
  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const response = await API.get("/analytics/overall");
      setAnalytics(response.data);
      setStats((previous) => ({
        ...previous,
        attendance: response.data.total || 0,
      }));
      setAnalyticsError("");
    } catch (err) {
      console.log("Analytics error:", err);
      setAnalyticsError(
        err.response?.data?.message ||
        "Unable to load analytics."
      );
    } finally {
      setAnalyticsLoading(false);
    }
  };
  // Fetch pending registration requests
  const fetchPendingUsers = async () => {
    try {
      const response = await API.get("/approvals/pending");
      setPendingUsers(response.data);
      setApprovalError("");
    } catch (err) {
      console.log("Pending users error:", err);
      setApprovalError(
        err.response?.data?.message ||
        "Unable to load pending registration requests."
      );
    }
  };
  useEffect(() => {
    fetchStats();
    fetchPendingUsers();
    fetchUsers();
    fetchAttendance();
    fetchAnalytics();
  }, []);
  // Approve or reject registration
  const handleApproval = async (userId, action) => {
    try {
      setApprovalLoading(true);
      setProcessingUser(userId);
      setApprovalMessage("");
      setApprovalError("");
      const response = await API.put(
        `/approvals/${action}/${userId}`
      );
      setApprovalMessage(response.data.message);
      await fetchPendingUsers();
      await fetchUsers();
      if (action === "approve") {
        await fetchStats();
      }
    } catch (err) {
      console.log("Approval error:", err);
      setApprovalError(
        err.response?.data?.message ||
        "Unable to process registration request."
      );
    } finally {
      setApprovalLoading(false);
      setProcessingUser("");
    }
  };
  // Sidebar menu
  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Students", icon: "♙" },
    { name: "Teachers", icon: "♧" },
    { name: "Attendance", icon: "▣" },
    { name: "Analytics", icon: "▥" },
  ];
  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };
  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };
  // Dashboard cards
  const cards = [
    {
      title: "Total Students",
      value: stats.students,
      icon: "🎓",
      color: "#a78bfa",
      description: "Registered students",
    },
    {
      title: "Total Teachers",
      value: stats.teachers,
      icon: "👨‍🏫",
      color: "#38bdf8",
      description: "Registered teachers",
    },
    {
      title: "Total Attendance",
      value: stats.attendance,
      icon: "📅",
      color: "#34d399",
      description: "Attendance records",
    },
  ];
  const students = users.filter(
    (user) => user.role === "student"
  );
  const teachers = users.filter(
    (user) => user.role === "teacher"
  );
  // Reusable user table
  const renderUserTable = (userList) => (
    <div className="admin-data-table-wrapper">
      <table className="admin-data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Registration Date</th>
          </tr>
        </thead>
        <tbody>
          {userList.map((user) => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                <span className="approval-role">
                  {user.role?.toUpperCase()}
                </span>
              </td>
              <td>{formatDate(user.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {userList.length === 0 && (
        <p className="admin-info-message">
          No records found.
        </p>
      )}
    </div>
  );
  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span className="admin-logo-icon">✦</span>
          <span>Smart Attendance</span>
        </div>
        <p className="admin-menu-label">MAIN MENU</p>
        <nav className="admin-navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`admin-nav-link ${
                activeSection === item.name ? "active" : ""
              }`}
              onClick={() => setActiveSection(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Admin Account</small>
            </div>
          </div>
          <button
            className="admin-logout"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>
        </div>
      </aside>
      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-breadcrumb">
              Pages / {activeSection}
            </p>
            <h2>{activeSection} Overview</h2>
          </div>
          <div className="admin-topbar-right">
            <span className="admin-status-dot"></span>
            <span>System Overview</span>
          </div>
        </header>
        {/* DASHBOARD */}
        {activeSection === "Dashboard" && (
          <>
            <section className="admin-welcome">
              <div>
                <span className="admin-welcome-label">
                  ADMIN PANEL
                </span>
                <h1>Welcome Back, Admin! 👋</h1>
                <p>
                  Here's what's happening in your attendance
                  management system.
                </p>
              </div>
              <div className="admin-welcome-icon">
                📊
              </div>
            </section>
            <section className="admin-stats-section">
              <div className="admin-section-heading">
                <div>
                  <h3>Statistics Overview</h3>
                  <p>
                    Your institution's key information at a glance.
                  </p>
                </div>
                <span className="admin-live-label">
                  ● LIVE OVERVIEW
                </span>
              </div>
              {loading && (
                <p className="admin-info-message">
                  Loading statistics...
                </p>
              )}
              {error && (
                <p className="admin-error-message">
                  {error}
                </p>
              )}
              <div className="admin-stats-grid">
                {cards.map((card) => (
                  <div
                    className="admin-stat-card"
                    key={card.title}
                  >
                    <div className="admin-stat-top">
                      <span className="admin-stat-title">
                        {card.title}
                      </span>
                      <span
                        className="admin-stat-icon"
                        style={{ color: card.color }}
                      >
                        {card.icon}
                      </span>
                    </div>
                    <h2>
                      {loading ? "—" : card.value ?? 0}
                    </h2>
                    <p>{card.description}</p>
                    <div
                      className="admin-stat-line"
                      style={{ background: card.color }}
                    ></div>
                  </div>
                ))}
              </div>
            </section>
            {/* Approval Management */}
            <section className="admin-approval-section">
              <div className="admin-section-heading">
                <div>
                  <h3>User Approval Management</h3>
                  <p>
                    Review and manage new Student and Teacher
                    registrations.
                  </p>
                </div>
                <span className="admin-live-label">
                  {pendingUsers.length} PENDING
                </span>
              </div>
              {approvalMessage && (
                <p className="approval-success">
                  {approvalMessage}
                </p>
              )}
              {approvalError && (
                <p className="admin-error-message">
                  {approvalError}
                </p>
              )}
              {!approvalError && pendingUsers.length === 0 && (
                <p className="admin-info-message">
                  No pending registration requests.
                </p>
              )}
              <div className="approval-list">
                {pendingUsers.map((user) => (
                  <div
                    className="approval-user-card"
                    key={user._id}
                  >
                    <div className="approval-user-info">
                      <div className="approval-avatar">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4>{user.name}</h4>
                        <p>{user.email}</p>
                        <span className="approval-role">
                          {user.role.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="approval-actions">
                      <button
                        className="approve-button"
                        disabled={approvalLoading}
                        onClick={() =>
                          handleApproval(user._id, "approve")
                        }
                      >
                        {processingUser === user._id &&
                        approvalLoading
                          ? "Processing..."
                          : "✓ Approve"}
                      </button>
                      <button
                        className="reject-button"
                        disabled={approvalLoading}
                        onClick={() =>
                          handleApproval(user._id, "reject")
                        }
                      >
                        {processingUser === user._id &&
                        approvalLoading
                          ? "Processing..."
                          : "✕ Reject"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section className="admin-bottom-card">
              <div className="admin-bottom-icon">🛡️</div>
              <div>
                <h3>Attendance Management System</h3>
                <p>
                  Manage student records, teacher information,
                  and attendance activities from your
                  administration dashboard.
                </p>
              </div>
            </section>
          </>
        )}
        {/* STUDENTS */}
        {activeSection === "Students" && (
          <section className="admin-content-section">
            <div className="admin-section-heading">
              <div>
                <h3>Student Management</h3>
                <p>View all registered student accounts.</p>
              </div>
              <span className="admin-live-label">
                {students.length} STUDENTS
              </span>
            </div>
            {usersLoading && (
              <p className="admin-info-message">
                Loading students...
              </p>
            )}
            {usersError && (
              <p className="admin-error-message">
                {usersError}
              </p>
            )}
            {!usersLoading && !usersError &&
              renderUserTable(students)}
          </section>
        )}
        {/* TEACHERS */}
        {activeSection === "Teachers" && (
          <section className="admin-content-section">
            <div className="admin-section-heading">
              <div>
                <h3>Teacher Management</h3>
                <p>View all registered teacher accounts.</p>
              </div>
              <span className="admin-live-label">
                {teachers.length} TEACHERS
              </span>
            </div>
            {usersLoading && (
              <p className="admin-info-message">
                Loading teachers...
              </p>
            )}
            {usersError && (
              <p className="admin-error-message">
                {usersError}
              </p>
            )}
            {!usersLoading && !usersError &&
              renderUserTable(teachers)}
          </section>
        )}
        {/* ATTENDANCE */}
        {activeSection === "Attendance" && (
          <section className="admin-content-section">
            <div className="admin-section-heading">
              <div>
                <h3>Attendance Management</h3>
                <p>
                  View attendance records for all students.
                </p>
              </div>
              <span className="admin-live-label">
                {attendanceRecords.length} RECORDS
              </span>
            </div>
            {attendanceLoading && (
              <p className="admin-info-message">
                Loading attendance records...
              </p>
            )}
            {attendanceError && (
              <p className="admin-error-message">
                {attendanceError}
              </p>
            )}
            {!attendanceLoading && !attendanceError && (
              <div className="admin-data-table-wrapper">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Subject</th>
                      <th>Date</th>
                      <th>Method</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceRecords.map((record) => (
                      <tr key={record._id}>
                        <td>
                          {record.student?.name || "Unknown"}
                        </td>
                        <td>
                          {record.student?.email || "N/A"}
                        </td>
                        <td>
                          {record.subject?.name || "N/A"}
                        </td>
                        <td>{formatDate(record.date)}</td>
                        <td>
                          {record.method || "manual"}
                        </td>
                        <td>
                          <span
                            className={
                              record.status === "Present"
                                ? "attendance-present"
                                : "attendance-absent"
                            }
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {attendanceRecords.length === 0 && (
                  <p className="admin-info-message">
                    No attendance records found.
                  </p>
                )}
              </div>
            )}
          </section>
        )}
        {/* ANALYTICS */}
        {activeSection === "Analytics" && (
          <section className="admin-content-section">
            <div className="admin-section-heading">
              <div>
                <h3>Attendance Analytics</h3>
                <p>
                  Overall attendance performance of your institution.
                </p>
              </div>
              <span className="admin-live-label">
                ANALYTICS
              </span>
            </div>
            {analyticsLoading && (
              <p className="admin-info-message">
                Loading analytics...
              </p>
            )}
            {analyticsError && (
              <p className="admin-error-message">
                {analyticsError}
              </p>
            )}
            {!analyticsLoading && !analyticsError && (
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <div className="admin-stat-top">
                    <span className="admin-stat-title">
                      Total Records
                    </span>
                    <span className="admin-stat-icon">📊</span>
                  </div>
                  <h2>{analytics.total}</h2>
                  <p>Total attendance entries</p>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-top">
                    <span className="admin-stat-title">
                      Present
                    </span>
                    <span className="admin-stat-icon">✅</span>
                  </div>
                  <h2>{analytics.present}</h2>
                  <p>Present attendance records</p>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-top">
                    <span className="admin-stat-title">
                      Absent
                    </span>
                    <span className="admin-stat-icon">❌</span>
                  </div>
                  <h2>{analytics.absent}</h2>
                  <p>Absent attendance records</p>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-top">
                    <span className="admin-stat-title">
                      Attendance Rate
                    </span>
                    <span className="admin-stat-icon">📈</span>
                  </div>
                  <h2>
                    {Number(
                      analytics.attendanceRate || 0
                    ).toFixed(1)}%
                  </h2>
                  <p>Overall attendance percentage</p>
                </div>
              </div>
            )}
          </section>
        )}
        <footer className="admin-footer">
          © 2026 Smart Attendance Management System
        </footer>
      </main>
    </div>
  );
}
export default AdminDashboard;
