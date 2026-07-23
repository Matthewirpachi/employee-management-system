import { FaBell, FaMoon } from "react-icons/fa";

function SettingsPage({
  darkMode,
  notificationsEnabled,
  onDarkModeChange,
  onNotificationsChange,
}) {
  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your dashboard preferences.</p>
        </div>
      </div>

      <article className="panel settings-panel">
        <div className="settings-row">
          <div className="settings-label">
            <FaMoon />
            <div>
              <strong>Dark Mode</strong>
              <span>{darkMode ? "Dark appearance is active." : "Light appearance is active."}</span>
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={(event) => onDarkModeChange(event.target.checked)}
            />
            <span />
          </label>
        </div>

        <div className="settings-row">
          <div className="settings-label">
            <FaBell />
            <div>
              <strong>Notifications</strong>
              <span>{notificationsEnabled ? "Notification badge updates are on." : "Notification badge updates are off."}</span>
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(event) => onNotificationsChange(event.target.checked)}
            />
            <span />
          </label>
        </div>
      </article>
    </>
  );
}

export default SettingsPage;
