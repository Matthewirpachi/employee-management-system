import { useEffect, useState } from "react";
import axios from "axios";
import { FaDownload } from "react-icons/fa";
import API_BASE from "../api";

const currentDate = new Date();

function Payroll({ role = "ADMIN", employeeId = "", employees = [] }) {
  const isAdmin = role === "ADMIN";
  const [form, setForm] = useState({
    employeeId: employeeId || employees[0]?.employeeId || "",
    basicSalary: 30000,
    hra: 5000,
    allowance: 2000,
    tax: 1000,
    deduction: 500,
    month: currentDate.getMonth() + 1,
    year: currentDate.getFullYear(),
  });
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const activeEmployeeId = isAdmin
    ? form.employeeId || employees[0]?.employeeId || ""
    : employeeId;

  const getAuthConfig = (extra = {}) => ({
    ...extra,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...(extra.headers || {}),
    },
  });

  const getErrorMessage = (requestError, fallback) =>
    requestError.response?.data?.detail ||
    requestError.response?.data?.message ||
    requestError.response?.data?.error ||
    fallback;

  const fetchPayroll = async (selectedEmployeeId = activeEmployeeId, showLoader = true) => {
    if (!selectedEmployeeId || selectedEmployeeId === "N/A") {
      setPayrolls([]);
      return;
    }

    try {
      if (showLoader) {
        setLoading(true);
      }
      setError("");
      const endpoint = isAdmin
        ? `${API_BASE}/payroll/employee/${selectedEmployeeId}`
        : `${API_BASE}/payroll/mine`;
      const response = await axios.get(
        endpoint,
        getAuthConfig()
      );
      setPayrolls(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to fetch payroll records."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin && employeeId && employeeId !== "N/A") {
      fetchPayroll(employeeId);

      const refreshPayroll = () => {
        fetchPayroll(employeeId, false);
      };

      window.addEventListener("focus", refreshPayroll);
      const interval = window.setInterval(refreshPayroll, 15000);

      return () => {
        window.removeEventListener("focus", refreshPayroll);
        window.clearInterval(interval);
      };
    }
  }, [employeeId, isAdmin]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const generatePayroll = async (event) => {
    event.preventDefault();

    if (!activeEmployeeId) {
      setError("Select an employee.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      await axios.post(
        `${API_BASE}/payroll/generate`,
        { ...form, employeeId: activeEmployeeId },
        getAuthConfig()
      );
      setSuccess("Payroll generated successfully.");
      await fetchPayroll(activeEmployeeId);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to generate payroll."));
    } finally {
      setLoading(false);
    }
  };

  const downloadPayslip = async () => {
    if (!activeEmployeeId || activeEmployeeId === "N/A") {
      setError("Employee ID is unavailable.");
      return;
    }

    try {
      setDownloading(true);
      setError("");
      const response = await axios.get(
        isAdmin
          ? `${API_BASE}/payroll/payslip/${activeEmployeeId}`
          : `${API_BASE}/payroll/payslip/mine`,
        getAuthConfig({ responseType: "blob" })
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `payslip-${activeEmployeeId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to download payslip. Generate payroll first."
        )
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Payroll</h1>
          <p>
            {isAdmin
              ? "Generate payroll and download employee payslips."
              : "Review your salary records and download your latest payslip."}
          </p>
        </div>
      </div>

      {isAdmin && (
        <article className="panel payroll-form-panel">
          <h2>Generate Payroll</h2>
          <form className="payroll-form" onSubmit={generatePayroll}>
            <label>
              Employee
              <select
                name="employeeId"
                value={activeEmployeeId}
                onChange={handleChange}
              >
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.employeeId}>
                    {employee.fullName} ({employee.employeeId})
                  </option>
                ))}
              </select>
            </label>
            {[
              ["basicSalary", "Basic Salary"],
              ["hra", "HRA"],
              ["allowance", "Allowance"],
              ["tax", "Tax"],
              ["deduction", "Deduction"],
              ["month", "Month"],
              ["year", "Year"],
            ].map(([name, label]) => (
              <label key={name}>
                {label}
                <input
                  type="number"
                  name={name}
                  min={name === "month" ? "1" : "0"}
                  max={name === "month" ? "12" : undefined}
                  value={form[name]}
                  onChange={handleChange}
                />
              </label>
            ))}
            <button type="submit" disabled={loading}>
              {loading ? "Generating..." : "Generate Payroll"}
            </button>
          </form>
        </article>
      )}

      <article className="panel payslip-download-card">
        <div>
          <strong>Latest Payslip</strong>
          <span>
            Download the latest available payroll record as a PDF.
          </span>
        </div>
        <button
          type="button"
          disabled={downloading || !activeEmployeeId}
          onClick={downloadPayslip}
        >
          <FaDownload />
          {downloading ? "Downloading..." : "Download PDF"}
        </button>
      </article>

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <article className="panel recent-panel">
        <div className="panel-header">
          <h2>{isAdmin ? "Employee Payroll Records" : "My Payroll Records"}</h2>
          {isAdmin && (
            <button
              type="button"
              disabled={!activeEmployeeId}
              onClick={() => fetchPayroll(activeEmployeeId)}
            >
              View Records
            </button>
          )}
        </div>

        {loading && <p>Loading payroll records...</p>}
        {!loading && payrolls.length === 0 && (
          <p className="muted-text">No payroll records found.</p>
        )}
        {!loading && payrolls.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Month</th>
                <th>Year</th>
                <th>Basic Salary</th>
                <th>HRA</th>
                <th>Allowance</th>
                <th>Tax</th>
                <th>Deduction</th>
                <th>Net Salary</th>
              </tr>
            </thead>
            <tbody>
              {payrolls.map((payroll) => (
                <tr key={payroll.id}>
                  <td>{payroll.employeeId}</td>
                  <td>{payroll.month}</td>
                  <td>{payroll.year}</td>
                  <td>{payroll.basicSalary}</td>
                  <td>{payroll.hra}</td>
                  <td>{payroll.allowance}</td>
                  <td>{payroll.tax}</td>
                  <td>{payroll.deduction}</td>
                  <td>{payroll.netSalary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
    </>
  );
}

export default Payroll;
