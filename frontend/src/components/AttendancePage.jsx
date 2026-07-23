import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FaCalendarAlt, FaCheck, FaTimes } from "react-icons/fa";

const today = new Date().toISOString().slice(0, 10);

function AttendancePage({ role, employees = [], employeeProfile = {} }) {
  const isAdmin = role === "ADMIN";
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const employeeId = employeeProfile.employeeId;

  const employeeMap = useMemo(() => {
    return employees.reduce((map, employee) => {
      map[employee.employeeId] = employee.fullName;
      return map;
    }, {});
  }, [employees]);

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const getErrorMessage = (error, fallback) => {
    const data = error.response?.data;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data?.message) {
      return data.message;
    }

    if (data?.error) {
      return data.error;
    }

    if (error.response?.status === 401 || error.response?.status === 403) {
      return "Your session does not have employee attendance access. Please log in again.";
    }

    return fallback;
  };

  const fetchAttendance = async () => {
    try {
      setError("");
      setLoading(true);

      const url = isAdmin
        ? "http://localhost:8080/api/attendance"
        : "http://localhost:8080/api/attendance/mine";

      if (!isAdmin && (!employeeId || employeeId === "N/A")) {
        setAttendance([]);
        return;
      }

      const response = await axios.get(url, getAuthConfig());
      setAttendance(response.data);
    } catch (error) {
      setError(getErrorMessage(error, "Failed to fetch attendance."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        setError("");
        setLoading(true);

        const url = isAdmin
          ? "http://localhost:8080/api/attendance"
          : "http://localhost:8080/api/attendance/mine";

        if (!isAdmin && (!employeeId || employeeId === "N/A")) {
          setAttendance([]);
          return;
        }

        const response = await axios.get(url, getAuthConfig());
        setAttendance(response.data);
      } catch (error) {
        setError(getErrorMessage(error, "Failed to fetch attendance."));
      } finally {
        setLoading(false);
      }
    };

    loadAttendance();
  }, [isAdmin, employeeId]);

  const checkIn = async () => {
    if (!employeeId || employeeId === "N/A") {
      setError("Employee profile is unavailable.");
      return;
    }

    try {
      setError("");
      setSaving(true);

      await axios.post(
        "http://localhost:8080/api/attendance/check-in",
        {},
        getAuthConfig()
      );

      await fetchAttendance();
    } catch (error) {
      setError(getErrorMessage(error, "Check-in failed."));
    } finally {
      setSaving(false);
    }
  };

  const checkOut = async () => {
    if (!employeeId || employeeId === "N/A") {
      setError("Employee profile is unavailable.");
      return;
    }

    try {
      setError("");
      setSaving(true);

      await axios.post(
        "http://localhost:8080/api/attendance/check-out",
        {},
        getAuthConfig()
      );

      await fetchAttendance();
    } catch (error) {
      setError(getErrorMessage(error, "Check-out failed."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Attendance</h1>
          <p>
            {isAdmin
              ? "Review employee attendance records."
              : "Check in, check out, and review your attendance history."}
          </p>
        </div>

        <div className="attendance-date-chip">
          <FaCalendarAlt />
          <span>{today}</span>
        </div>
      </div>

      {!isAdmin && (
        <article className="panel attendance-form-panel">
          <h2>Today&apos;s Attendance</h2>

          {error && <p className="error-text">{error}</p>}

          <div className="attendance-form">
            <button
              type="button"
              className="present-button"
              disabled={saving}
              onClick={checkIn}
            >
              <FaCheck />
              Check In
            </button>

            <button
              type="button"
              className="absent-button"
              disabled={saving}
              onClick={checkOut}
            >
              <FaTimes />
              Check Out
            </button>
          </div>
        </article>
      )}

      <article className="panel recent-panel">
        <div className="panel-header">
          <h2>{isAdmin ? "Attendance Records" : "My Attendance History"}</h2>
        </div>

        {loading && <p>Loading attendance...</p>}

        {!loading && attendance.length === 0 && (
          <p className="muted-text">No attendance records found.</p>
        )}

        {!loading && attendance.length > 0 && (
          <table>
           <thead>
            <tr>
           <th>Employee ID</th>
           {isAdmin && <th>Employee</th>}
           <th>Date</th>
           <th>Check In</th>
           <th>Check Out</th>
           <th>Working Hours</th>
           <th>Status</th>
          </tr>
         </thead>

            <tbody>
              {attendance.map((record) => (
                <tr key={record.id}>
              <td>{record.employeeId}</td>

             {isAdmin && (
          <td>{employeeMap[record.employeeId] || "Employee"}</td>
         )}

  <td>{record.date}</td>

  <td>{record.checkInTime || "-"}</td>

  <td>{record.checkOutTime || "-"}</td>

  <td>
    {record.workingHours
      ? record.workingHours.toFixed(2)
      : "-"}
  </td>

  <td>
    <span
      className={`status-pill ${
        record.status === "ABSENT" ? "absent" : ""
      }`}
    >
      {record.status}
    </span>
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

export default AttendancePage;
