
import { useEffect, useState } from "react";
import api from "../../services/api";

const documents = [
  {
    id: "REGISTRATION_CONFIRMATION",
    title: "Registration Confirmation Letter",
    description: "Your internship registration confirmation.",
    stage: "Registration",
    icon: "📄",
  },
  {
    id: "OFFER",
    title: "Internship Offer Letter",
    description: "Your official internship offer letter.",
    stage: "Offer",
    icon: "📋",
  },
  {
    id: "JOINING",
    title: "Internship Joining Letter",
    description: "Your internship joining confirmation.",
    stage: "Joining",
    icon: "📝",
  },
  {
    id: "COMPLETION",
    title: "Internship Completion Letter",
    description: "Your internship completion confirmation.",
    stage: "Completion",
    icon: "🎓",
  },
  {
    id: "EXPERIENCE",
    title: "Experience Letter",
    description: "Your internship experience details.",
    stage: "Experience",
    icon: "🏅",
  },
  {
    id: "COMPLETION_CERTIFICATE",
    title: "Completion Certificate",
    description: "Your official internship completion certificate.",
    stage: "Certificate",
    icon: "📜",
  },
];

function MyLetters() {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyLetters();
  }, []);

  async function fetchMyLetters() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/my-program/letters");

      const data =
        response.data?.letters ||
        response.data?.student?.letters ||
        [];

      setLetters(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("My letters loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your letters. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function getLetter(documentType) {
    return letters.find(
      (letter) => letter.letterType === documentType
    );
  }

  function getStatus(letter) {
    if (!letter || !letter.generated) {
      return "Pending";
    }

    return "Available";
  }

  function getFileUrl(letter) {
    if (!letter?.documentUrl) return "";

    return letter.documentUrl.startsWith("http")
      ? letter.documentUrl
      : `http://localhost:5000${letter.documentUrl}`;
  }

  function handleView(letter) {
    const url = getFileUrl(letter);

    if (!url) {
      setError("PDF is not available yet.");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleDownload(letter) {
    const url = getFileUrl(letter);

    if (!url) {
      setError("PDF is not available yet.");
      return;
    }

    const link = document.createElement("a");
    link.href = url;
    link.download = letter.fileName || "TAiM-Letter.pdf";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const allDocuments = documents.map((document) => {
    const letter = getLetter(document.id);

    return {
      ...document,
      letter,
      status: getStatus(letter),
    };
  });

  const filteredDocuments =
    selectedFilter === "all"
      ? allDocuments
      : allDocuments.filter(
          (document) =>
            document.status.toLowerCase() === selectedFilter
        );

  const availableCount = allDocuments.filter(
    (document) => document.status === "Available"
  ).length;

  const pendingCount = allDocuments.length - availableCount;

  return (
    <div className="dashboard-page letters-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>My Letters & Documents</h1>
          <p>
            View and download your internship letters and certificates.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="my-letters-summary">
        <div className="my-letters-summary-card">
          <h3>{allDocuments.length}</h3>
          <p>Total Documents</p>
        </div>

        <div className="my-letters-summary-card">
          <h3>{availableCount}</h3>
          <p>Available</p>
        </div>

        <div className="my-letters-summary-card">
          <h3>{pendingCount}</h3>
          <p>Pending</p>
        </div>
      </div>

      {/* Filter */}
      <div className="my-letters-filter">
        <label htmlFor="letterFilter">
          Filter documents
        </label>

        <select
          id="letterFilter"
          value={selectedFilter}
          onChange={(event) =>
            setSelectedFilter(event.target.value)
          }
        >
          <option value="all">All Documents</option>
          <option value="available">Available</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {loading && (
        <p className="letter-message">
          Loading your letters...
        </p>
      )}

      {error && (
        <p className="letter-message" role="alert">
          {error}
        </p>
      )}

      {/* Document Cards */}
      {!loading && (
        <div className="letters-grid">
          {filteredDocuments.map((item) => (
            <div className="letter-card" key={item.id}>
              <div className="letter-card-top">
                <span className="letter-icon">
                  {item.icon}
                </span>

                <span className="letter-stage">
                  {item.stage}
                </span>
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <div className="letter-card-status">
                <span
                  className={
                    item.status === "Available"
                      ? "status-available"
                      : "status-pending"
                  }
                >
                  {item.status}
                </span>
              </div>

              {item.letter?.letterNumber && (
                <p>
                  Letter No: {item.letter.letterNumber}
                </p>
              )}

              <div className="letter-card-actions">
                <button
                  type="button"
                  className="letter-generate-btn"
                  disabled={
                    item.status !== "Available" ||
                    !item.letter?.documentUrl
                  }
                  onClick={() => handleView(item.letter)}
                >
                  View PDF
                </button>

                <button
                  type="button"
                  className="letter-send-btn"
                  disabled={
                    item.status !== "Available" ||
                    !item.letter?.documentUrl
                  }
                  onClick={() => handleDownload(item.letter)}
                >
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredDocuments.length === 0 && (
        <p>No documents found.</p>
      )}
    </div>
  );
}

export default MyLetters;
