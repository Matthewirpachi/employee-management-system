import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE from "../api";

const documentTypes = [
  ["RESUME", "Resume"],
  ["AADHAAR_PAN", "Aadhaar/PAN"],
  ["OFFER_LETTER", "Offer Letter"],
];

function DocumentsPage({ role = "EMPLOYEE" }) {
  const isAdmin = role === "ADMIN";
  const [documents, setDocuments] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingType, setSavingType] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");
      const endpoint = isAdmin
        ? `${API_BASE}/documents/admin`
        : `${API_BASE}/documents/mine`;
      const response = await axios.get(endpoint, getAuthConfig());
      setDocuments(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to fetch documents."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [isAdmin]);

  const handleFileChange = (documentType, file) => {
    setSelectedFiles((current) => ({
      ...current,
      [documentType]: file,
    }));
  };

  const uploadDocument = async (documentType) => {
    const file = selectedFiles[documentType];

    if (!file) {
      setError("Please choose a file before uploading.");
      return;
    }

    try {
      setSavingType(documentType);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("file", file);

      await axios.post(
        `${API_BASE}/documents/mine/${documentType}`,
        formData,
        getAuthConfig({
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
      );

      setSelectedFiles((current) => ({
        ...current,
        [documentType]: null,
      }));
      setSuccess("Document uploaded successfully.");
      await fetchDocuments();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to upload document."));
    } finally {
      setSavingType("");
    }
  };

  const downloadDocument = async (employeeDocument, shouldOpen = false) => {
    try {
      setError("");
      const endpoint = isAdmin
        ? `${API_BASE}/documents/admin/${employeeDocument.id}/download`
        : `${API_BASE}/documents/mine/${employeeDocument.id}/download`;
      const response = await axios.get(
        endpoint,
        getAuthConfig({ responseType: "blob" })
      );
      const blob = new Blob([response.data], {
        type: employeeDocument.contentType || "application/octet-stream",
      });
      const url = window.URL.createObjectURL(blob);

      if (shouldOpen) {
        window.open(url, "_blank", "noopener,noreferrer");
        window.setTimeout(() => window.URL.revokeObjectURL(url), 30000);
        return;
      }

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", employeeDocument.originalFileName || "document");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Failed to open document."));
    }
  };

  const formatTimestamp = (value) => {
    if (!value) {
      return "-";
    }

    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  };

  const formatFileSize = (size) => {
    if (!size) {
      return "-";
    }

    if (size < 1024 * 1024) {
      return `${Math.round(size / 1024)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      <div className="attendance-heading">
        <div>
          <h1>Employee Documents</h1>
          <p>
            {isAdmin
              ? "View uploaded employee documents."
              : "Upload your resume, Aadhaar/PAN, and offer letter."}
          </p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      {!isAdmin && (
        <article className="panel document-upload-panel">
          <h2>Upload Documents</h2>

          <div className="document-upload-grid">
            {documentTypes.map(([documentType, label]) => (
              <div className="document-upload-card" key={documentType}>
                <strong>{label}</strong>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={(event) =>
                    handleFileChange(documentType, event.target.files?.[0])
                  }
                />
                <button
                  type="button"
                  disabled={savingType === documentType}
                  onClick={() => uploadDocument(documentType)}
                >
                  {savingType === documentType ? "Uploading..." : "Upload"}
                </button>
              </div>
            ))}
          </div>
        </article>
      )}

      <article className="panel recent-panel">
        <div className="panel-header">
          <h2>{isAdmin ? "Employee Document List" : "My Documents"}</h2>
        </div>

        {loading && <p>Loading documents...</p>}

        {!loading && documents.length === 0 && (
          <p className="muted-text">No documents uploaded yet.</p>
        )}

        {!loading && documents.length > 0 && (
          <table>
            <thead>
              <tr>
                {isAdmin && <th>Employee Name</th>}
                <th>Employee ID</th>
                <th>Document Type</th>
                <th>File Name</th>
                <th>Size</th>
                <th>Uploaded At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((document) => (
                <tr key={document.id}>
                  {isAdmin && <td>{document.employeeName}</td>}
                  <td>{document.employeeId}</td>
                  <td>{document.documentType.replace("_", "/")}</td>
                  <td>{document.originalFileName}</td>
                  <td>{formatFileSize(document.fileSize)}</td>
                  <td>{formatTimestamp(document.uploadedAt)}</td>
                  <td>
                    <div className="document-actions">
                      <button
                        type="button"
                        onClick={() => downloadDocument(document, true)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadDocument(document)}
                      >
                        Download
                      </button>
                    </div>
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

export default DocumentsPage;
