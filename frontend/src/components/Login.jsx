import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaHome,
  FaUserTie,
  FaUser,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Admin");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password || !role) {
      setError("Please fill all fields and select a role.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const response = await axios.post("http://localhost:8080/api/users/login", {
        email,
        password,
      });

      const { token, user } = response.data;
      const userRole = user?.role?.replace(/^ROLE_/i, "").toUpperCase();

      if (!token || !user || !userRole) {
        throw new Error("Login response is missing token or user details.");
      }

      if (userRole !== role.toUpperCase()) {
        setError("Selected role does not match your account.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify({ ...user, role: userRole }));
      localStorage.setItem("role", userRole);

      if (userRole === "ADMIN" || userRole === "SUB_ADMIN") {
        navigate("/admin-dashboard");
      } else if (userRole === "EMPLOYEE") {
        navigate("/employee-dashboard");
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Invalid email or password";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <button
        type="button"
        className="login-home-button"
        onClick={() => navigate("/")}
      >
        <FaHome />
        <span>Home</span>
      </button>

      <div className="login-shell">
        <section className="left-panel">
          <div className="brand-top">
            <div className="logo-box">
              <FaUsers />
            </div>
            <div>
              <h1>EMS</h1>
              <h3>Employee Management System</h3>
            </div>
          </div>

          <div className="illustration-box">
            <div className="circle-shape">
              <div className="chart-card chart-card-left">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="chart-card chart-card-right">
                <span></span>
                <span></span>
              </div>

              <div className="avatar avatar-left"></div>
              <div className="avatar avatar-main"></div>
              <div className="avatar avatar-right"></div>
              <div className="laptop"></div>
              <div className="plant-shape"></div>
            </div>
          </div>

          <div className="welcome-copy">
            <h2>Welcome Back!</h2>
            <p>Login to access your account and manage your work efficiently.</p>
          </div>
        </section>

        <section className="login-card">
          <div className="login-title">
            <h1>Login</h1>
            <p>Sign in to continue</p>
          </div>

          <form className="login-form" onSubmit={handleLogin}>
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

            {error && <p className="error-text">{error}</p>}

            <div className="remember-row">
              <label>
                <input type="checkbox" /> Remember me
              </label>

              <span
                className="forgot-password"
                onClick={() => navigate("/forgot-password")}
              >
                Forgot Password?
              </span>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>

            <p className="register-text">
              Don&apos;t have an account?{" "}
              <span className="auth-link" onClick={() => navigate("/register")}>
                Register
              </span>
            </p>

            {/* Role Selection */}
            <div className="role-section">
              <h3>Login as</h3>

              <div className="role-buttons">
                <button
                  type="button"
                  className={
                    role === "Admin"
                      ? "role-btn active admin"
                      : "role-btn admin"
                  }
                  onClick={() => setRole("Admin")}
                >
                  <FaUserTie /> Admin
                </button>

                <button
                  type="button"
                  className={
                    role === "Sub_Admin"
                      ? "role-btn active sub-admin"
                      : "role-btn sub-admin"
                  }
                  onClick={() => setRole("Sub_Admin")}
                >
                  <FaUserShield /> Sub Admin
                </button>

                <button
                  type="button"
                  className={
                    role === "Employee"
                      ? "role-btn active employee"
                      : "role-btn employee"
                  }
                  onClick={() => setRole("Employee")}
                >
                  <FaUser /> Employee
                </button>
              </div>
            </div>
          </form>

          <div className="footer-text">
            &copy; 2024 EMS. All rights reserved.
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
