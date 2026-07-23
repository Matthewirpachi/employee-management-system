import { useState } from "react";
import axios from "axios";
import API_BASE from "../api";

function ProfilePage({ profile, onProfileUpdated }) {
  const [contactForm, setContactForm] = useState({
    phone: profile.phone || "",
    address: profile.address || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const getErrorMessage = (requestError, fallback) =>
    requestError.response?.data?.message ||
    requestError.response?.data?.error ||
    requestError.response?.data ||
    fallback;

  const updateContact = async (event) => {
    event.preventDefault();

    try {
      setSavingProfile(true);
      setError("");
      setSuccess("");
      const response = await axios.put(
        `${API_BASE}/users/profile`,
        contactForm,
        getAuthConfig()
      );
      onProfileUpdated(response.data);

      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({ ...storedUser, ...response.data })
      );
      setSuccess("Profile updated successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to update profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePassword = async (event) => {
    event.preventDefault();

    if (passwordForm.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);
      setError("");
      setSuccess("");
      await axios.put(
        `${API_BASE}/users/profile/password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        getAuthConfig()
      );
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccess("Password updated successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to update password."));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>My Profile</h1>
          <p>View your employee information and manage contact details.</p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <article className="panel profile-information-panel">
        <h2>Personal Information</h2>
        <div className="employee-details-grid">
          <div>
            <span>Employee ID</span>
            <strong>{profile.employeeId}</strong>
          </div>
          <div>
            <span>Full Name</span>
            <strong>{profile.fullName}</strong>
          </div>
          <div>
            <span>Email</span>
            <strong>{profile.email}</strong>
          </div>
          <div>
            <span>Role</span>
            <strong>{profile.role}</strong>
          </div>
        </div>
      </article>

      <div className="dashboard-grid two-columns profile-form-grid">
        <article className="panel">
          <h2>Contact Information</h2>
          <form className="profile-form" onSubmit={updateContact}>
            <label>
              Phone
              <input
                type="tel"
                value={contactForm.phone}
                maxLength="30"
                onChange={(event) =>
                  setContactForm((current) => ({
                    ...current,
                    phone: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Address
              <textarea
                rows="4"
                maxLength="1000"
                value={contactForm.address}
                onChange={(event) =>
                  setContactForm((current) => ({
                    ...current,
                    address: event.target.value,
                  }))
                }
              />
            </label>
            <button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Update Profile"}
            </button>
          </form>
        </article>

        <article className="panel">
          <h2>Update Password</h2>
          <form className="profile-form" onSubmit={updatePassword}>
            <label>
              Current Password
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(event) =>
                  setPasswordForm((current) => ({
                    ...current,
                    currentPassword: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              New Password
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(event) =>
                  setPasswordForm((current) => ({
                    ...current,
                    newPassword: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Confirm New Password
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(event) =>
                  setPasswordForm((current) => ({
                    ...current,
                    confirmPassword: event.target.value,
                  }))
                }
              />
            </label>
            <button type="submit" disabled={savingPassword}>
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </article>
      </div>
    </>
  );
}

export default ProfilePage;
