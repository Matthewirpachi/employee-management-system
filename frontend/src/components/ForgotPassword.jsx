import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import { FaEnvelope, FaArrowLeft } from "react-icons/fa";

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleReset = (e) => {
    e.preventDefault();

    if (!email) {
      setError("Please enter your Email or Employee ID.");
      setMessage("");
      return;
    }

    setError("");
    setMessage("Verification link sent successfully.");
  };

  return (
    <div className="login-container">
      <div className="login-shell">
        {/* LEFT SIDE */}
        <section className="left-panel">
          <div className="welcome-copy">
            <h2>Forgot Password?</h2>
            <p>
              Enter your Email or Employee ID to verify and reset your password.
            </p>
          </div>
        </section>

        {/* RIGHT SIDE */}
        <section className="login-card">
          <div className="login-title">
            <h1>Reset Password</h1>
            <p>Recover your account access</p>
          </div>

          <form className="login-form" onSubmit={handleReset}>
            <div className="input-box">
              <FaEnvelope className="icon" />
              <input
                type="text"
                placeholder="Email or Employee ID"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {error && <p className="error-text">{error}</p>}
            {message && (
              <p
                className="error-text"
                style={{ color: "#16a34a" }}
              >
                {message}
              </p>
            )}

            <button type="submit">Send Reset Link</button>

            <p className="register-text">
              <span
                style={{
                  color: "#2563eb",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                onClick={() => navigate("/")}
              >
                <FaArrowLeft /> Back to Login
              </span>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default ForgotPassword;