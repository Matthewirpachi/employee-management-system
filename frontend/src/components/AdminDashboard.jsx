import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Payroll from "./Payroll";
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Legend as ChartLegend,
  Tooltip as ChartTooltip,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";
import {
  FaBars,
  FaBell,
  FaBuilding,
  FaCalendarAlt,
  FaChartLine,
  FaClock,
  FaCog,
  FaEdit,
  FaEye,
  FaFileAlt,
  FaHome,
  FaHourglassHalf,
  FaMoneyBillWave,
  FaSignOutAlt,
  FaTrash,
  FaUserCheck,
  FaUserCircle,
  FaUserShield,
  FaUserTimes,
  FaUsers,
  FaWallet,
} from "react-icons/fa";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import AttendancePage from "./AttendancePage";
import DocumentsPage from "./DocumentsPage";
import LeavePage from "./LeavePage";
import NotificationsPage from "./NotificationsPage";
import SettingsPage from "./SettingsPage";
import "../styles/Dashboard.css";

ChartJS.register(ArcElement, CategoryScale, ChartLegend, ChartTooltip);

const navItems = [
  [FaHome, "Dashboard"],
  [FaUsers, "Employees"],
  [FaClock, "Attendance"],
  [FaCalendarAlt, "Leaves"],
  [FaWallet, "Payroll"],
  [FaBuilding, "Departments"],
  [FaFileAlt, "Audit Logs"],
  [FaFileAlt, "Documents"],
  [FaChartLine, "Reports"],
  [FaBell, "Notifications"],
  [FaUserShield, "Sub Admins"],
  [FaCog, "Settings"],
];

const initialFormData = {
  fullName: "",
  email: "",
  password: "",
  role: "EMPLOYEE",
  department: "",
};

const initialDashboardStats = {
  totalEmployees: 0,
  presentToday: 0,
  absentToday: 0,
  pendingLeaveRequests: 0,
  totalPayrollThisMonth: 0,
};

const initialAnalytics = {
  attendanceTrends: [],
  employeesByDepartment: [],
  monthlyPayrollExpenses: [],
  leaveStatistics: [],
};

const departmentOptions = [
  "IT",
  "HR",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
  "Support",
];

const chartColors = ["#1d66d1", "#16a34a", "#f59e0b", "#22c1c3", "#8b5cf6", "#ef4444", "#64748b"];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

function ReportsAnalytics({ analytics }) {
  const leaveChartData = useMemo(
    () => ({
      labels: analytics.leaveStatistics.map((item) => item.name),
      datasets: [
        {
          data: analytics.leaveStatistics.map((item) => item.value),
          backgroundColor: chartColors,
          borderWidth: 0,
        },
      ],
    }),
    [analytics.leaveStatistics]
  );

  const hasDepartmentData = analytics.employeesByDepartment.some(
    (item) => item.value > 0
  );
  const hasLeaveData = analytics.leaveStatistics.some((item) => item.value > 0);

  return (
    <div className="reports-grid">
      <article className="panel chart-panel">
        <h2>Attendance Trends</h2>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={analytics.attendanceTrends}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5edf6" />
            <XAxis dataKey="month" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="present" stroke="#16a34a" strokeWidth={3} />
            <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={3} />
            <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={3} />
            <Line type="monotone" dataKey="halfDay" name="Half Day" stroke="#1d66d1" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </article>

      <article className="panel chart-panel">
        <h2>Employees by Department</h2>
        {hasDepartmentData ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={analytics.employeesByDepartment}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={92}
                label
              >
                {analytics.employeesByDepartment.map((entry, index) => (
                  <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="muted-text">Assign employees to departments to populate this chart.</p>
        )}
      </article>

      <article className="panel chart-panel">
        <h2>Monthly Payroll Expenses</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={analytics.monthlyPayrollExpenses}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5edf6" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Bar dataKey="amount" name="Payroll" fill="#1d66d1" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </article>

      <article className="panel chart-panel">
        <h2>Leave Statistics</h2>
        {hasLeaveData ? (
          <div className="chartjs-wrapper">
            <Doughnut
              data={leaveChartData}
              options={{
                plugins: {
                  legend: {
                    position: "bottom",
                  },
                },
                maintainAspectRatio: false,
              }}
            />
          </div>
        ) : (
          <p className="muted-text">No leave requests found yet.</p>
        )}
      </article>
    </div>
  );
}

function DepartmentAssignments({
  employees,
  savingDepartment,
  departmentError,
  onAssignDepartment,
}) {
  const employeeRows = employees.filter((employee) => employee.role === "EMPLOYEE");

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Departments</h1>
          <p>Assign employees to departments and keep reporting data accurate.</p>
        </div>
      </div>

      {departmentError && <p className="error-text">{departmentError}</p>}

      <article className="panel recent-panel">
        <div className="panel-header">
          <h2>Employee Department Assignment</h2>
        </div>

        {employeeRows.length === 0 ? (
          <p className="muted-text">No employees available for assignment.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Current Department</th>
                <th>Assign Department</th>
              </tr>
            </thead>
            <tbody>
              {employeeRows.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.employeeId}</td>
                  <td>{employee.fullName}</td>
                  <td>{employee.email}</td>
                  <td>{employee.department || "Unassigned"}</td>
                  <td>
                    <select
                      className="department-select"
                      value={employee.department || ""}
                      disabled={savingDepartment === employee.id}
                      onChange={(event) =>
                        onAssignDepartment(employee, event.target.value)
                      }
                    >
                      <option value="">Unassigned</option>
                      {departmentOptions.map((department) => (
                        <option key={department} value={department}>
                          {department}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
    </>
  );
}

function AuditLogs({ auditLogs }) {
  const formatTimestamp = (value) => {
    if (!value) {
      return "-";
    }

    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  };

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Audit Logs</h1>
          <p>Track important admin actions across employees, payroll, and leave approvals.</p>
        </div>
      </div>

      <article className="panel recent-panel">
        <div className="panel-header">
          <h2>System Activity</h2>
        </div>

        {auditLogs.length === 0 ? (
          <p className="muted-text">No audit logs recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Action</th>
                <th>Performed By</th>
                <th>Timestamp</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>
                    <span className="status-pill audit-action">
                      {log.action}
                    </span>
                  </td>
                  <td>{log.performedBy}</td>
                  <td>{formatTimestamp(log.timestamp)}</td>
                  <td>{log.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
    </>
  );
}

function EmployeeManagement({
  employees,
  loading,
  error,
  formMode,
  formError,
  formData,
  selectedEmployee,
  saving,
  onAdd,
  onClose,
  onInputChange,
  onSubmit,
  onView,
  onEdit,
  onDelete,
}) {
  const employeeRows = employees.filter((employee) => employee.role !== "SUB_ADMIN");

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Employees</h1>
          <p>Add, update, view, and remove employee accounts.</p>
        </div>
        <button className="primary-heading-action" onClick={onAdd}>Add Employee</button>
      </div>

      <article className="panel recent-panel">
        {loading && <p>Loading employees...</p>}
        {error && <p className="error-text">{error}</p>}

        {formMode && (
          <div className="employee-crud-panel">
            <div className="panel-header">
              <h2>
                {formMode === "add" && "Add Employee"}
                {formMode === "edit" && "Edit Employee"}
                {formMode === "view" && "Employee Details"}
              </h2>
              <button type="button" onClick={onClose}>Close</button>
            </div>

            {formError && <p className="error-text">{formError}</p>}

            {formMode === "view" && selectedEmployee && (
              <div className="employee-details-grid">
                <div><span>Employee ID</span><strong>{selectedEmployee.employeeId}</strong></div>
                <div><span>Full Name</span><strong>{selectedEmployee.fullName}</strong></div>
                <div><span>Email</span><strong>{selectedEmployee.email}</strong></div>
                <div><span>Role</span><strong>{selectedEmployee.role}</strong></div>
                <div><span>Department</span><strong>{selectedEmployee.department || "Unassigned"}</strong></div>
              </div>
            )}

            {(formMode === "add" || formMode === "edit") && (
              <form className="employee-form" onSubmit={onSubmit}>
                <label>
                  Full Name
                  <input type="text" name="fullName" value={formData.fullName} onChange={onInputChange} />
                </label>
                <label>
                  Email
                  <input type="email" name="email" value={formData.email} onChange={onInputChange} />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    placeholder={formMode === "edit" ? "Leave blank to keep current password" : ""}
                    onChange={onInputChange}
                  />
                </label>
                <label>
                  Role
                  <select name="role" value={formData.role} onChange={onInputChange}>
                    <option value="EMPLOYEE">EMPLOYEE</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </label>
                <label>
                  Department
                  <select name="department" value={formData.department} onChange={onInputChange}>
                    <option value="">Unassigned</option>
                    {departmentOptions.map((department) => (
                      <option key={department} value={department}>{department}</option>
                    ))}
                  </select>
                </label>
                <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Employee"}</button>
              </form>
            )}
          </div>
        )}

        {!loading && !error && employeeRows.length === 0 && (
          <p className="muted-text">No employees found.</p>
        )}

        {!loading && !error && employeeRows.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employeeRows.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.employeeId}</td>
                  <td>{employee.fullName}</td>
                  <td>{employee.email}</td>
                  <td>{employee.role}</td>
                  <td>{employee.department || "Unassigned"}</td>
                  <td>
                    <div className="action-icons">
                      <button type="button" aria-label="View employee" onClick={() => onView(employee.id)}><FaEye /></button>
                      <button type="button" aria-label="Edit employee" onClick={() => onEdit(employee.id)}><FaEdit /></button>
                      <button type="button" aria-label="Delete employee" onClick={() => onDelete(employee)}><FaTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
    </>
  );
}

function SubAdminManagement({
  subAdmins,
  loading,
  error,
  onApprove,
  onDisapprove,
  onDelete,
}) {
  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Sub Admins</h1>
          <p>Approve, pause, or delete sub-admin access requests.</p>
        </div>
      </div>

      <article className="panel recent-panel">
        {loading && <p>Loading sub-admins...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && subAdmins.length === 0 && (
          <p className="muted-text">No sub-admin requests found.</p>
        )}
        {!loading && !error && subAdmins.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subAdmins.map((subAdmin) => (
                <tr key={subAdmin.id}>
                  <td>{subAdmin.employeeId}</td>
                  <td>{subAdmin.fullName}</td>
                  <td>{subAdmin.email}</td>
                  <td>
                    <span className={`status-pill ${subAdmin.approved ? "approved" : "pending"}`}>
                      {subAdmin.approved ? "Approved" : "Pending"}
                    </span>
                  </td>
                  <td>
                    <div className="action-icons">
                      <button
                        type="button"
                        aria-label="Approve sub-admin"
                        disabled={subAdmin.approved}
                        onClick={() => onApprove(subAdmin.id)}
                      >
                        <FaUserCheck />
                      </button>
                      <button
                        type="button"
                        aria-label="Disapprove sub-admin"
                        disabled={!subAdmin.approved}
                        onClick={() => onDisapprove(subAdmin.id)}
                      >
                        <FaUserTimes />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete sub-admin"
                        onClick={() => onDelete(subAdmin)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
    </>
  );
}

function AdminDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [formMode, setFormMode] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [dashboardStats, setDashboardStats] = useState(initialDashboardStats);
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [auditLogs, setAuditLogs] = useState([]);
  const [savingDepartment, setSavingDepartment] = useState(null);
  const [departmentError, setDepartmentError] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [subAdmins, setSubAdmins] = useState([]);
  const [subAdminLoading, setSubAdminLoading] = useState(false);
  const [subAdminError, setSubAdminError] = useState("");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("ems-dark-mode") === "true"
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => localStorage.getItem("ems-notifications-enabled") !== "false"
  );

  const role = localStorage.getItem("role") || "ADMIN";
  const isMainAdmin = role === "ADMIN";
  const visibleNavItems = isMainAdmin
    ? navItems
    : navItems.filter(([, label]) => label !== "Sub Admins");

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const getErrorMessage = (error, fallback) =>
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.response?.data ||
    fallback;

  const fetchUnreadNotifications = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8080/api/notifications/unread-count",
        getAuthConfig()
      );
      setUnreadNotifications(response.data.count || 0);
    } catch {
      setUnreadNotifications(0);
    }
  };

  const fetchEmployees = async () => {
    try {
      setError("");
      setLoading(true);

      const [employeesResponse, statsResponse, analyticsResponse, auditLogsResponse] = await Promise.all([
        axios.get("http://localhost:8080/api/users", getAuthConfig()),
        axios.get(
          "http://localhost:8080/api/admin/dashboard/stats",
          getAuthConfig()
        ),
        axios.get(
          "http://localhost:8080/api/admin/dashboard/analytics",
          getAuthConfig()
        ),
        axios.get(
          "http://localhost:8080/api/admin/audit-logs",
          getAuthConfig()
        ),
      ]);

      setEmployees(employeesResponse.data);
      setDashboardStats(statsResponse.data);
      setAnalytics(analyticsResponse.data);
      setAuditLogs(auditLogsResponse.data);
    } catch (error) {
      setError(getErrorMessage(error, "Failed to fetch employees."));
    } finally {
      setLoading(false);
    }
  };

  const fetchSubAdmins = async () => {
    if (!isMainAdmin) {
      setSubAdmins([]);
      return;
    }

    try {
      setSubAdminError("");
      setSubAdminLoading(true);
      const response = await axios.get(
        "http://localhost:8080/api/users/sub-admins",
        getAuthConfig()
      );
      setSubAdmins(response.data);
    } catch (error) {
      setSubAdminError(getErrorMessage(error, "Failed to fetch sub-admins."));
    } finally {
      setSubAdminLoading(false);
    }
  };

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setError("");
        setLoading(true);

        const [employeesResponse, statsResponse, analyticsResponse, auditLogsResponse] = await Promise.all([
          axios.get("http://localhost:8080/api/users", getAuthConfig()),
          axios.get(
            "http://localhost:8080/api/admin/dashboard/stats",
            getAuthConfig()
          ),
          axios.get(
            "http://localhost:8080/api/admin/dashboard/analytics",
            getAuthConfig()
          ),
          axios.get(
            "http://localhost:8080/api/admin/audit-logs",
            getAuthConfig()
          ),
        ]);

        setEmployees(employeesResponse.data);
        setDashboardStats(statsResponse.data);
        setAnalytics(analyticsResponse.data);
        setAuditLogs(auditLogsResponse.data);
      } catch (error) {
        setError(getErrorMessage(error, "Failed to fetch employees."));
      } finally {
        setLoading(false);
      }
    };

    loadEmployees();
  }, []);

  useEffect(() => {
    fetchSubAdmins();
  }, [role]);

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

  const openAddForm = () => {
    setSelectedEmployee(null);
    setFormData(initialFormData);
    setFormError("");
    setFormMode("add");
  };

  const openViewEmployee = async (id) => {
    try {
      setFormError("");

      const response = await axios.get(
        `http://localhost:8080/api/users/${id}`,
        getAuthConfig()
      );

      setSelectedEmployee(response.data);
      setFormMode("view");
    } catch (error) {
      setError(getErrorMessage(error, "Failed to fetch employee details."));
    }
  };

  const openEditEmployee = async (id) => {
    try {
      setFormError("");

      const response = await axios.get(
        `http://localhost:8080/api/users/${id}`,
        getAuthConfig()
      );

      const employee = response.data;
      setSelectedEmployee(employee);
      setFormData({
        fullName: employee.fullName || "",
        email: employee.email || "",
        password: "",
        role: employee.role || "EMPLOYEE",
        department: employee.department || "",
      });
      setFormMode("edit");
    } catch (error) {
      setError(getErrorMessage(error, "Failed to fetch employee details."));
    }
  };

  const closeEmployeePanel = () => {
    setSelectedEmployee(null);
    setFormData(initialFormData);
    setFormError("");
    setFormMode("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((currentFormData) => ({
      ...currentFormData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.fullName || !formData.email || !formData.role) {
      setFormError("Full name, email, and role are required.");
      return false;
    }

    if (formMode === "add" && !formData.password) {
      setFormError("Password is required for a new employee.");
      return false;
    }

    return true;
  };

  const handleSubmitEmployee = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        role: formData.role,
        department: formData.department,
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      if (formMode === "add") {
        await axios.post(
          "http://localhost:8080/api/users",
          payload,
          getAuthConfig()
        );
      } else if (formMode === "edit" && selectedEmployee) {
        await axios.put(
          `http://localhost:8080/api/users/${selectedEmployee.id}`,
          payload,
          getAuthConfig()
        );
      }

      closeEmployeePanel();
      fetchEmployees();
    } catch (error) {
      setFormError(getErrorMessage(error, "Failed to save employee."));
    } finally {
      setSaving(false);
    }
  };

  const deleteEmployee = async (employee) => {
    const confirmed = window.confirm(
      `Delete ${employee.fullName || "this employee"}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await axios.delete(
        `http://localhost:8080/api/users/${employee.id}`,
        getAuthConfig()
      );

      fetchEmployees();
    } catch (error) {
      setError(getErrorMessage(error, "Failed to delete employee."));
    }
  };

  const assignDepartment = async (employee, department) => {
    try {
      setDepartmentError("");
      setSavingDepartment(employee.id);

      await axios.put(
        `http://localhost:8080/api/users/${employee.id}`,
        {
          fullName: employee.fullName,
          email: employee.email,
          role: employee.role,
          department,
        },
        getAuthConfig()
      );

      await fetchEmployees();
    } catch (error) {
      setDepartmentError(
        getErrorMessage(error, "Failed to assign employee department.")
      );
    } finally {
      setSavingDepartment(null);
    }
  };

  const approveSubAdmin = async (id) => {
    try {
      setSubAdminError("");
      await axios.put(
        `http://localhost:8080/api/users/sub-admins/${id}/approve`,
        {},
        getAuthConfig()
      );
      fetchSubAdmins();
    } catch (error) {
      setSubAdminError(getErrorMessage(error, "Failed to approve sub-admin."));
    }
  };

  const disapproveSubAdmin = async (id) => {
    try {
      setSubAdminError("");
      await axios.put(
        `http://localhost:8080/api/users/sub-admins/${id}/disapprove`,
        {},
        getAuthConfig()
      );
      fetchSubAdmins();
    } catch (error) {
      setSubAdminError(getErrorMessage(error, "Failed to disapprove sub-admin."));
    }
  };

  const deleteSubAdmin = async (subAdmin) => {
    const confirmed = window.confirm(
      `Delete ${subAdmin.fullName || "this sub-admin"}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setSubAdminError("");
      await axios.delete(
        `http://localhost:8080/api/users/sub-admins/${subAdmin.id}`,
        getAuthConfig()
      );
      fetchSubAdmins();
    } catch (error) {
      setSubAdminError(getErrorMessage(error, "Failed to delete sub-admin."));
    }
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
          <span className="dashboard-brand-icon"><FaUsers /></span>
          <div>
            <span>EMS</span>
            <small>Employee Management System</small>
          </div>
        </div>

        <nav>
          {visibleNavItems.map(([Icon, label], index) => (
            <button
              key={label}
              className={activeSection === label || (index === 0 && activeSection === "Dashboard") ? "active" : ""}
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

          <label className="topbar-search">
            <FiSearch />
            <input type="search" placeholder="Search employees, departments..." />
          </label>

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
            <span className="avatar-initials">AD</span>

            <div>
              <strong>Admin User</strong>
              <span>{role}</span>
            </div>
            <FiChevronDown className="topbar-chevron" />
          </div>
        </header>

        <section className="dashboard-content">
             {activeSection === "Attendance" ? (
             <AttendancePage role="ADMIN" employees={employees} />
             ) : activeSection === "Employees" ? (
             <EmployeeManagement
                employees={employees}
                loading={loading}
                error={error}
                formMode={formMode}
                formError={formError}
                formData={formData}
                selectedEmployee={selectedEmployee}
                saving={saving}
                onAdd={openAddForm}
                onClose={closeEmployeePanel}
                onInputChange={handleInputChange}
                onSubmit={handleSubmitEmployee}
                onView={openViewEmployee}
                onEdit={openEditEmployee}
                onDelete={deleteEmployee}
              />
             ) : activeSection === "Leaves" ? (
             <LeavePage role="ADMIN" employees={employees} />
             ) : activeSection === "Payroll" ? (
             <Payroll role="ADMIN" employees={employees} />
              ) : activeSection === "Departments" ? (
              <DepartmentAssignments
                employees={employees}
                savingDepartment={savingDepartment}
                departmentError={departmentError}
                onAssignDepartment={assignDepartment}
              />
              ) : activeSection === "Audit Logs" ? (
              <AuditLogs auditLogs={auditLogs} />
              ) : activeSection === "Documents" ? (
              <DocumentsPage role="ADMIN" />
              ) : activeSection === "Reports" ? (
              <>
                <h1>Reports & Analytics</h1>
                <ReportsAnalytics analytics={analytics} />
              </>
              ) : activeSection === "Notifications" ? (
              <NotificationsPage
                role="ADMIN"
                employees={employees}
                onNotificationsRead={fetchUnreadNotifications}
              />
              ) : activeSection === "Sub Admins" && isMainAdmin ? (
              <SubAdminManagement
                subAdmins={subAdmins}
                loading={subAdminLoading}
                error={subAdminError}
                onApprove={approveSubAdmin}
                onDisapprove={disapproveSubAdmin}
                onDelete={deleteSubAdmin}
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
              <div className="dashboard-welcome">
                <div>
                  <h1>Welcome back, Admin</h1>
                  <p>Here&apos;s what&apos;s happening with your organization today.</p>
                </div>
                <div className="attendance-date-chip">
                  <FaCalendarAlt />
                  <span>{new Date().toLocaleDateString("en-CA")}</span>
                </div>
              </div>

              <div className="metric-grid admin-metrics">
                <article className="metric-card statistic-card">
                  <div className="metric-icon-box blue-bg">
                    <FaUsers />
                  </div>
                  <div>
                    <span>Total Employees</span>
                    <strong>{dashboardStats.totalEmployees}</strong>
                    <small>Registered employees</small>
                  </div>
                </article>

                <article className="metric-card statistic-card">
                  <div className="metric-icon-box green-bg">
                    <FaUserCheck />
                  </div>
                  <div>
                    <span>Present Today</span>
                    <strong>{dashboardStats.presentToday}</strong>
                    <small>Present, late, or half-day</small>
                  </div>
                </article>

                <article className="metric-card statistic-card">
                  <div className="metric-icon-box red-bg">
                    <FaUserTimes />
                  </div>
                  <div>
                    <span>Absent Today</span>
                    <strong>{dashboardStats.absentToday}</strong>
                    <small>Marked absent today</small>
                  </div>
                </article>

                <article className="metric-card statistic-card">
                  <div className="metric-icon-box amber-bg">
                    <FaHourglassHalf />
                  </div>
                  <div>
                    <span>Pending Leaves</span>
                    <strong>{dashboardStats.pendingLeaveRequests}</strong>
                    <small>Awaiting review</small>
                  </div>
                </article>

                <article className="metric-card statistic-card payroll-statistic">
                  <div className="metric-icon-box purple-bg">
                    <FaMoneyBillWave />
                  </div>
                  <div>
                    <span>Total Payroll This Month</span>
                    <strong>
                      {formatCurrency(dashboardStats.totalPayrollThisMonth)}
                    </strong>
                    <small>Combined net salary</small>
                  </div>
                </article>
              </div>

          <ReportsAnalytics analytics={analytics} />

            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
