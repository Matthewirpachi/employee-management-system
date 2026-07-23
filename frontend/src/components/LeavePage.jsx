import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FaCheck, FaTimes } from "react-icons/fa";
import API_BASE from "../api";

const initialForm = {
  leaveType: "CASUAL",
  startDate: "",
  endDate: "",
  reason: "",
};

function LeavePage({ role, employees = [] }) {
  const isAdmin = role === "ADMIN";
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const employeeMap = useMemo(
    () =>
      employees.reduce((map, employee) => {
        map[employee.employeeId] = employee.fullName;
        return map;
      }, {}),
    [employees]
  );

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const getErrorMessage = (requestError, fallback) =>
    requestError.response?.data?.detail ||
    requestError.response?.data?.message ||
    requestError.response?.data?.error ||
    fallback;

  const fetchRequests = async () => {
    try {
      setError("");
      setLoading(true);
      const endpoint = isAdmin ? `${API_BASE}/leaves` : `${API_BASE}/leaves/mine`;
      const response = await axios.get(endpoint, getAuthConfig());
      setRequests(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to fetch leave requests."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setError("");
        setLoading(true);
        const endpoint = isAdmin
          ? `${API_BASE}/leaves`
          : `${API_BASE}/leaves/mine`;
        const response = await axios.get(endpoint, getAuthConfig());
        setRequests(response.data);
      } catch (requestError) {
        setError(
          getErrorMessage(requestError, "Failed to fetch leave requests.")
        );
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, [isAdmin]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => {
      if (name === "startDate" && current.endDate && current.endDate < value) {
        return { ...current, startDate: value, endDate: value };
      }

      return { ...current, [name]: value };
    });
  };

  const openDatePicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // The native input still works if the browser blocks programmatic picker opening.
    }
  };

  const applyLeave = async (event) => {
    event.preventDefault();

    if (!form.startDate || !form.endDate || !form.reason.trim()) {
      setError("Leave dates and reason are required.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await axios.post(`${API_BASE}/leaves`, form, getAuthConfig());
      setForm(initialForm);
      setSuccess("Leave request submitted.");
      await fetchRequests();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to submit leave request."));
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, action) => {
    try {
      setSaving(true);
      setError("");
      await axios.put(
        `${API_BASE}/leaves/${id}/${action}`,
        {},
        getAuthConfig()
      );
      await fetchRequests();
    } catch (requestError) {
      setError(getErrorMessage(requestError, `Failed to ${action} leave.`));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Leave Management</h1>
          <p>
            {isAdmin
              ? "Review and manage employee leave requests."
              : "Apply for leave and review your request history."}
          </p>
        </div>
      </div>

      {!isAdmin && (
        <article className="panel leave-form-panel">
          <h2>Apply Leave</h2>
          <form className="leave-form" onSubmit={applyLeave}>
            <label>
              Leave Type
              <select
                name="leaveType"
                value={form.leaveType}
                onChange={handleChange}
              >
                <option value="CASUAL">Casual</option>
                <option value="SICK">Sick</option>
                <option value="EARNED">Earned</option>
                <option value="UNPAID">Unpaid</option>
              </select>
            </label>

            <label>
              Start Date
              <input
                type="date"
                name="startDate"
                required
                value={form.startDate}
                onChange={handleChange}
                onFocus={openDatePicker}
                onClick={openDatePicker}
              />
            </label>

            <label>
              End Date
              <input
                type="date"
                name="endDate"
                required
                min={form.startDate}
                value={form.endDate}
                onChange={handleChange}
                onFocus={openDatePicker}
                onClick={openDatePicker}
              />
            </label>

            <label className="leave-reason">
              Reason
              <textarea
                name="reason"
                rows="3"
                required
                maxLength="1000"
                value={form.reason}
                onChange={handleChange}
              />
            </label>

            <button type="submit" disabled={saving}>
              {saving ? "Submitting..." : "Apply Leave"}
            </button>
          </form>
        </article>
      )}

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <article className="panel recent-panel">
        <div className="panel-header">
          <h2>{isAdmin ? "All Leave Requests" : "My Leave History"}</h2>
        </div>

        {loading && <p>Loading leave requests...</p>}

        {!loading && requests.length === 0 && (
          <p className="muted-text">No leave requests found.</p>
        )}

        {!loading && requests.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                {isAdmin && <th>Employee</th>}
                <th>Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Reason</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>{request.employeeId}</td>
                  {isAdmin && (
                    <td>{employeeMap[request.employeeId] || "Employee"}</td>
                  )}
                  <td>{request.leaveType}</td>
                  <td>{request.startDate}</td>
                  <td>{request.endDate}</td>
                  <td>{request.reason}</td>
                  <td>
                    <span
                      className={`status-pill ${request.status.toLowerCase()}`}
                    >
                      {request.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      {request.status === "PENDING" ? (
                        <div className="leave-actions">
                          <button
                            type="button"
                            className="approve-button"
                            aria-label="Approve leave"
                            disabled={saving}
                            onClick={() => updateStatus(request.id, "approve")}
                          >
                            <FaCheck />
                          </button>
                          <button
                            type="button"
                            className="reject-button"
                            aria-label="Reject leave"
                            disabled={saving}
                            onClick={() => updateStatus(request.id, "reject")}
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
    </>
  );
}

export default LeavePage;
