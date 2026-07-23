import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaUserAlt,
  FaUserShield,
} from "react-icons/fa";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("EMPLOYEE");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!fullName || !email || !password || !confirmPassword) {
      setError("Please fill all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      await axios.post("http://localhost:8080/api/users/register", {
        fullName,
        email,
        password,
        role,
      });

      alert(
        role === "SUB_ADMIN"
          ? "Registration submitted. Admin approval is required before login."
          : "Registration successful!"
      );
      navigate("/");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Registration failed. Email may already exist.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-shell">
        {/* LEFT SIDE */}
        <section className="left-panel">
          <div className="welcome-copy">
            <h2>Create Account</h2>
            <p>
              Register to access Employee Management System and continue your
              work.
            </p>
          </div>
        </section>

        {/* RIGHT SIDE */}
        <section className="login-card">
          <div className="login-title">
            <h1>Register</h1>
            <p>Create your account</p>
          </div>

          <form className="login-form" onSubmit={handleRegister}>
            {/* Full Name */}
            <div className="input-box">
              <FaUserAlt className="icon" />
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            {/* Email */}
            <div className="input-box">
              <FaEnvelope className="icon" />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="role-section register-role-section">
              <h3>Register as</h3>
              <div className="role-buttons">
                <button
                  type="button"
                  className={
                    role === "EMPLOYEE"
                      ? "role-btn active employee"
                      : "role-btn employee"
                  }
                  onClick={() => setRole("EMPLOYEE")}
                >
                  <FaUserAlt /> Employee
                </button>
                <button
                  type="button"
                  className={
                    role === "SUB_ADMIN"
                      ? "role-btn active sub-admin"
                      : "role-btn sub-admin"
                  }
                  onClick={() => setRole("SUB_ADMIN")}
                >
                  <FaUserShield /> Sub Admin
                </button>
              </div>
            </div>

            {/* Password */}
            <div className="input-box">
              <FaLock className="icon" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="eye-icon"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="input-box">
              <FaLock className="icon" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
              />
              <button
                type="button"
                className="eye-icon"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>
            </div>

            {error && <p className="error-text">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </button>

            <p className="register-text">
              Already have an account?{" "}
              <span
                className="auth-link"
                onClick={() => navigate("/")}
              >
                Login
              </span>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Register;
