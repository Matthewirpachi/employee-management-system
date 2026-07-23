import { useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaBell,
  FaBuilding,
  FaChartLine,
  FaChartPie,
  FaCheckCircle,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaLock,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaShieldAlt,
  FaTwitter,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import "../styles/HomePage.css";

function DashboardPreview({ compact = false }) {
  const stats = [
    ["Employees", "1,248", "+12%"],
    ["Present", "934", "Today"],
    ["On Leave", "42", "7 teams"],
  ];

  const employees = [
    ["Aarav M.", "Engineering", "Active"],
    ["Neha S.", "HR", "Review"],
    ["Kiran P.", "Finance", "Active"],
  ];

  return (
    <div className={`home-dashboard-preview ${compact ? "compact" : ""}`}>
      <aside className="preview-sidebar">
        <span className="preview-logo"><FaUsers /></span>
        <b className="active"><FaChartLine /></b>
        <b><FaUserTie /></b>
        <b><FaBell /></b>
        <b><FaShieldAlt /></b>
      </aside>
      <main className="preview-workspace">
        <header className="preview-topbar">
          <div>
            <strong>Workforce Overview</strong>
            <small>Live HR operations</small>
          </div>
          <i></i>
          <i></i>
        </header>

        <div className="preview-cards" aria-hidden="true">
          {stats.map(([label, value, meta]) => (
            <span key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
              <em>{meta}</em>
            </span>
          ))}
        </div>

        <section className="preview-grid">
          <div className="preview-table">
            <div className="preview-panel-title">
              <strong>Employee Table</strong>
              <small>Status</small>
            </div>
            {employees.map(([name, team, status]) => (
              <div className="preview-row" key={name}>
                <span>{name}</span>
                <small>{team}</small>
                <em>{status}</em>
              </div>
            ))}
          </div>

          <div className="preview-chart">
            <div className="preview-panel-title">
              <strong>Attendance</strong>
              <small>Weekly</small>
            </div>
            <svg viewBox="0 0 260 110" aria-hidden="true">
              <path d="M8 86 C42 72, 54 78, 82 45 S128 55, 156 70 202 38, 250 55" />
              <path className="preview-line-muted" d="M8 72 C44 80, 68 66, 92 75 S148 82, 170 52 220 72, 250 42" />
            </svg>
          </div>

          <div className="preview-donut-card">
            <div className="preview-panel-title">
              <strong>Departments</strong>
              <small>Split</small>
            </div>
            <div className="preview-donut"></div>
          </div>
        </section>
      </main>
    </div>
  );
}

function HomePage() {
  const navigate = useNavigate();

  const features = [
    [FaUsers, "Employee Management", "Add, update, and manage employee records with clean profiles, documents, attendance, and payroll context."],
    [FaShieldAlt, "Role Based Access", "Give Admins, Sub-Admins, and Employees the right permissions without exposing sensitive actions."],
    [FaBell, "Notifications", "Surface approvals, reminders, announcements, and activity updates exactly when teams need them."],
    [FaChartPie, "Analytics", "Track workforce trends, department performance, leave patterns, and operational health in real time."],
  ];

  const previews = [
    ["Dashboard", "Overview of employees, departments, activities, and key statistics."],
    ["Employees", "Manage all employee information with advanced search and filters."],
    ["Profile", "Update personal information and account settings."],
    ["Notifications", "Stay updated with real-time notifications and announcements."],
  ];

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-brand">
          <span><FaUsers /></span>
          <div>
            <strong>EMS</strong>
            <small>Employee Management System</small>
          </div>
        </div>

        <nav>
          <a href="#home" className="active">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <button type="button" onClick={() => navigate("/login")}>Login</button>
      </header>

      <main id="home">
        <section className="home-hero">
          <div className="home-hero-copy">
            <h1>
              Employee
              <span>Management</span>
              <em>System</em>
            </h1>
            <p>
              Streamline employee records, departments, approvals,
              notifications, and workforce management in one powerful platform.
            </p>
            <div className="home-hero-actions">
              <button type="button" onClick={() => navigate("/login")}>
                Login <FaArrowRight />
              </button>
              <a href="#features">Learn More</a>
            </div>
          </div>

          <div className="home-hero-preview">
            <DashboardPreview />
          </div>
        </section>

        <section className="home-section" id="features">
          <h2>Features</h2>
          <div className="home-feature-grid">
            {features.map(([Icon, title, copy]) => (
              <article key={title}>
                <span><Icon /></span>
                <h3>{title}</h3>
                <p>{copy}</p>
                <FaArrowRight />
              </article>
            ))}
          </div>
        </section>

        <section className="home-stats">
          <div><FaUsers /><strong>1000+</strong><span>Employees Managed</span></div>
          <div><FaBuilding /><strong>50+</strong><span>Departments</span></div>
          <div><FaLock /><strong>99.9%</strong><span>Secure Access</span></div>
          <div><FaCheckCircle /><strong>24/7</strong><span>System Availability</span></div>
        </section>

        <section className="home-section">
          <h2>Platform Preview</h2>
          <div className="home-preview-grid">
            {previews.map(([title, copy]) => (
              <article key={title}>
                <DashboardPreview compact />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="home-about" id="about">
          <div className="home-about-art">
            <DashboardPreview compact />
          </div>
          <div>
            <h2>About EMS</h2>
            <p>
              Our Employee Management System helps organizations of all sizes
              streamline their HR processes, improve productivity, and manage
              their workforce efficiently from a centralized platform.
            </p>
            <button type="button" onClick={() => navigate("/login")}>
              Learn More About EMS
            </button>
          </div>
        </section>
      </main>

      <footer className="home-footer" id="contact">
        <div className="home-footer-grid">
          <div className="home-brand">
            <span><FaUsers /></span>
            <div>
              <strong>EMS</strong>
              <small>Employee Management System</small>
            </div>
          </div>
          <div>
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </div>
          <div>
            <h3>Resources</h3>
            <span>Documentation</span>
            <span>Privacy Policy</span>
            <span>Terms & Conditions</span>
            <span>Support</span>
          </div>
          <div>
            <h3>Contact Us</h3>
            <span><FaPhoneAlt /> +91 9876543210</span>
            <span><FaEnvelope /> support@emssystem.com</span>
            <span><FaMapMarkerAlt /> 123 Business Street, City</span>
          </div>
        </div>
        <div className="home-footer-bottom">
          <span>© 2026 Employee Management System. All rights reserved.</span>
          <div>
            <FaFacebookF />
            <FaTwitter />
            <FaLinkedinIn />
            <FaInstagram />
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
