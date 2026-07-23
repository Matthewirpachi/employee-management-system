import { useEffect, useState } from "react";
import axios from "axios";
import { FaBell, FaCheckDouble, FaPaperPlane } from "react-icons/fa";
import API_BASE from "../api";

const initialMessage = { employeeId: "", title: "", message: "" };

function NotificationsPage({ role, employees = [], onNotificationsRead }) {
  const isAdmin = role === "ADMIN";
  const [notifications, setNotifications] = useState([]);
  const [messageForm, setMessageForm] = useState(initialMessage);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const auth = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  useEffect(() => {
    const load = async () => {
      try {
        const response = await axios.get(`${API_BASE}/notifications`, auth());
        setNotifications(response.data);
        if (response.data.some((item) => !item.read)) {
          await axios.put(`${API_BASE}/notifications/read-all`, {}, auth());
          onNotificationsRead?.();
        }
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load notifications.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!messageForm.employeeId || !messageForm.title.trim() || !messageForm.message.trim()) {
      setError("Employee, title, and message are required.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      await axios.post(`${API_BASE}/notifications/send`, messageForm, auth());
      setMessageForm(initialMessage);
      setSuccess("Notification sent to employee.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to send notification.");
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (value) =>
    new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" })
      .format(new Date(value));

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Notifications</h1>
          <p>Review recent activity and messages.</p>
        </div>
      </div>

      {isAdmin && (
        <article className="panel notification-compose-panel">
          <h2>Send Message to Employee</h2>
          <form className="notification-compose-form" onSubmit={sendMessage}>
            <label>
              Employee
              <select value={messageForm.employeeId} onChange={(event) => setMessageForm({ ...messageForm, employeeId: event.target.value })}>
                <option value="">Select employee</option>
                {employees.filter((employee) => employee.role === "EMPLOYEE").map((employee) => (
                  <option key={employee.id} value={employee.employeeId}>
                    {employee.fullName} ({employee.employeeId})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title
              <input value={messageForm.title} onChange={(event) => setMessageForm({ ...messageForm, title: event.target.value })} />
            </label>
            <label className="notification-message-field">
              Message
              <textarea rows="3" value={messageForm.message} onChange={(event) => setMessageForm({ ...messageForm, message: event.target.value })} />
            </label>
            <button type="submit" disabled={saving}><FaPaperPlane />{saving ? "Sending..." : "Send"}</button>
          </form>
        </article>
      )}

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <article className="panel recent-panel">
        <div className="panel-header">
          <h2>Recent Notifications</h2>
          <span className="notification-read-label"><FaCheckDouble /> Marked read when viewed</span>
        </div>
        {loading && <p>Loading notifications...</p>}
        {!loading && notifications.length === 0 && <p className="muted-text">No notifications yet.</p>}
        <div className="notification-list">
          {notifications.map((notification) => (
            <article className="notification-item" key={notification.id}>
              <div className="notification-item-icon"><FaBell /></div>
              <div>
                <strong>{notification.title}</strong>
                <p>{notification.message}</p>
                <span>{formatTime(notification.createdAt)}</span>
              </div>
            </article>
          ))}
        </div>
      </article>
    </>
  );
}

export default NotificationsPage;
