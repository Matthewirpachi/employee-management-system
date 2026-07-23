import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaBars,
  FaBell,
  FaBuilding,
  FaCalendarAlt,
  FaCog,
  FaFileAlt,
  FaHome,
  FaPlane,
  FaProjectDiagram,
  FaSignOutAlt,
  FaUser,
  FaUserCircle,
  FaWallet,
} from "react-icons/fa";
import AttendancePage from "./AttendancePage";
import DocumentsPage from "./DocumentsPage";
import LeavePage from "./LeavePage";
import Payroll from "./Payroll";
import ProfilePage from "./ProfilePage";
import NotificationsPage from "./NotificationsPage";
import SettingsPage from "./SettingsPage";
import "../styles/Dashboard.css";

const navItems = [
  [FaHome, "Dashboard"],
  [FaUser, "My Profile"],
  [FaCalendarAlt, "Attendance"],
  [FaPlane, "Leaves"],
  [FaWallet, "Payroll"],
  [FaFileAlt, "Documents"],
  [FaBell, "Notifications"],
  [FaCog, "Settings"],
];

const placeholders = {
  department: "To be updated",
  joiningDate: "To be updated",
  projectName: "Internal EMS Portal",
  projectStartDate: "To be updated",
  projectEndDate: "To be updated",
  pan: "ABCDE1234F",
  aadhar: "XXXX-XXXX-1234",
  bankName: "HDFC Bank",
  ifsc: "HDFC0001234",
};

function DetailSection({ title, children }) {
  return (
    <article className="panel">
      <h2>{title}</h2>
      <div className="employee-details-grid">{children}</div>
    </article>
  );
}

function DetailItem({ label, value }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value || "N/A"}</strong>
    </div>
  );
}

function EmployeeDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [apiProfile, setApiProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("ems-dark-mode") === "true"
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => localStorage.getItem("ems-notifications-enabled") !== "false"
  );

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchEmployeeProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          return;
        }

        const response = await axios.get("http://localhost:8080/api/users/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setApiProfile(response.data);
      } catch (error) {
        setProfileError(
          error.response?.data?.message ||
            error.response?.data?.error ||
            "Unable to refresh employee profile."
        );
      }
    };

    fetchEmployeeProfile();
  }, []);

  const fetchUnreadNotifications = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8080/api/notifications/unread-count",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setUnreadNotifications(response.data.count || 0);
    } catch {
      setUnreadNotifications(0);
    }
  };

  useEffect(() => {
    if (!notificationsEnabled) {
      setUnreadNotifications(0);
      return;
    }

    fetchUnreadNotifications();
    const interval = window.setInterval(fetchUnreadNotifications, 30000);
    return () => window.clearInterval(interval);
  }, [notificationsEnabled]);

  const updateDarkMode = (enabled) => {
    setDarkMode(enabled);
    localStorage.setItem("ems-dark-mode", String(enabled));
  };

  const updateNotifications = (enabled) => {
    setNotificationsEnabled(enabled);
    localStorage.setItem("ems-notifications-enabled", String(enabled));
    if (!enabled) {
      setUnreadNotifications(0);
    } else {
      fetchUnreadNotifications();
    }
  };

  const user = {
    ...storedUser,
    ...(apiProfile || {}),
  };

  const employeeProfile = {
    employeeId: user.employeeId || "N/A",
    fullName: user.fullName || "Employee",
    email: user.email || "N/A",
    role: user.role || "EMPLOYEE",
    phone: user.phone || "",
    address: user.address || "",
    department: user.department || placeholders.department,
    joiningDate: user.joiningDate || user.dateOfJoining || placeholders.joiningDate,
    projectName:
      user.projectName || user.currentProjectName || placeholders.projectName,
    projectStartDate:
      user.projectStartDate || user.startDate || placeholders.projectStartDate,
    projectEndDate: user.projectEndDate || user.endDate || placeholders.projectEndDate,
    pan: user.pan || user.panNumber || placeholders.pan,
    aadhar: user.aadhar || user.aadharNumber || placeholders.aadhar,
    bankName: user.bankName || placeholders.bankName,
    ifsc: user.ifsc || user.ifscCode || placeholders.ifsc,
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  return (
    <div className={`dashboard-page ${darkMode ? "dark-mode" : ""}`}>
      <aside className={`dashboard-sidebar ${isSidebarOpen ? "open" : ""}`}>
        <div className="dashboard-brand">
          <span className="dashboard-brand-icon"><FaUser /></span>
          <div>
            <span>EMS</span>
            <small>Employee Management System</small>
          </div>
        </div>

        <nav>
          {navItems.map(([Icon, label], index) => (
            <button
              className={activeSection === label || (index === 0 && activeSection === "Dashboard") ? "active" : ""}
              key={label}
              onClick={() => {
                setActiveSection(label);
                setIsSidebarOpen(false);
              }}
            >
              <Icon />
              <span>{label}</span>
            </button>
          ))}

          <button onClick={logout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      {isSidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="menu-button"
            aria-label="Open menu"
            onClick={() => setIsSidebarOpen(true)}
          >
            <FaBars />
          </button>

          <div className="topbar-user">
            <button
              type="button"
              className="notification-bell"
              aria-label="Open notifications"
              onClick={() => setActiveSection("Notifications")}
            >
              <FaBell />
              {unreadNotifications > 0 && (
                <span>{unreadNotifications > 99 ? "99+" : unreadNotifications}</span>
              )}
            </button>
            <FaUserCircle className="avatar-icon" />

            <div>
              <strong>{employeeProfile.fullName}</strong>
              <span>{employeeProfile.role}</span>
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          {activeSection === "Attendance" ? (
            <AttendancePage role="EMPLOYEE" employeeProfile={employeeProfile} />
          ) : activeSection === "My Profile" ? (
            <ProfilePage
              profile={employeeProfile}
              onProfileUpdated={setApiProfile}
            />
          ) : activeSection === "Leaves" ? (
            <LeavePage role="EMPLOYEE" />
          ) : activeSection === "Payroll" ? (
            <Payroll
              role="EMPLOYEE"
              employeeId={employeeProfile.employeeId}
            />
          ) : activeSection === "Documents" ? (
            <DocumentsPage role="EMPLOYEE" />
          ) : activeSection === "Notifications" ? (
            <NotificationsPage
              role="EMPLOYEE"
              onNotificationsRead={fetchUnreadNotifications}
            />
          ) : activeSection === "Settings" ? (
            <SettingsPage
              darkMode={darkMode}
              notificationsEnabled={notificationsEnabled}
              onDarkModeChange={updateDarkMode}
              onNotificationsChange={updateNotifications}
            />
          ) : (
            <>
              <h1>Welcome, {employeeProfile.fullName}</h1>

          {profileError && <p className="error-text">{profileError}</p>}

          <div className="metric-grid employee-metrics">
            <article className="profile-card">
              <FaUserCircle />
              <div>
                <strong>{employeeProfile.fullName}</strong>
                <span>Employee ID: {employeeProfile.employeeId}</span>
                <small>Email: {employeeProfile.email}</small>
                <small>Role: {employeeProfile.role}</small>
              </div>
            </article>

            <article className="metric-card">
              <span>Department</span>
              <strong>{employeeProfile.department}</strong>
              <small>Professional detail</small>
              <FaBuilding className="metric-icon blue" />
            </article>

            <article className="metric-card">
              <span>Project</span>
              <strong>{employeeProfile.projectName}</strong>
              <small>Current assignment</small>
              <FaProjectDiagram className="metric-icon green" />
            </article>

            <article className="metric-card">
              <span>Finance Details</span>
              <strong>Available</strong>
              <small>PAN, Aadhar, Bank and IFSC</small>
              <FaWallet className="metric-icon purple" />
            </article>
          </div>

          <div className="dashboard-grid">
            <DetailSection title="Professional Details">
              <DetailItem label="Role" value={employeeProfile.role} />
              <DetailItem label="Department" value={employeeProfile.department} />
              <DetailItem
                label="Joining Date"
                value={employeeProfile.joiningDate}
              />
            </DetailSection>
          </div>

          <div className="dashboard-grid two-columns recent-panel">
            <DetailSection title="Project Details">
              <DetailItem label="Project Name" value={employeeProfile.projectName} />
              <DetailItem
                label="Start Date"
                value={employeeProfile.projectStartDate}
              />
              <DetailItem label="End Date" value={employeeProfile.projectEndDate} />
            </DetailSection>

            <DetailSection title="Finance Details">
              <DetailItem label="PAN" value={employeeProfile.pan} />
              <DetailItem label="Aadhar" value={employeeProfile.aadhar} />
              <DetailItem label="Bank Name" value={employeeProfile.bankName} />
              <DetailItem label="IFSC" value={employeeProfile.ifsc} />
            </DetailSection>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default EmployeeDashboard;
