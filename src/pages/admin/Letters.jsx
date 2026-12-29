
import { useEffect, useState } from "react";
import api from "../../services/api";

const documents = [
  {
    id: "REGISTRATION_CONFIRMATION",
    title: "Registration Confirmation Letter",
    description: "Confirms successful internship registration.",
    stage: "Registration",
    icon: "📄",
  },
  {
    id: "OFFER",
    title: "Internship Offer Letter",
    description: "Official internship offer and acceptance details.",
    stage: "Offer",
    icon: "📋",
  },
  {
    id: "JOINING",
    title: "Internship Joining Letter",
    description: "Confirms internship joining information.",
    stage: "Joining",
    icon: "📝",
  },
  {
    id: "COMPLETION",
    title: "Internship Completion Letter",
    description: "Confirms successful internship completion.",
    stage: "Completion",
    icon: "🎓",
  },
  {
    id: "EXPERIENCE",
    title: "Experience Letter",
    description: "Documents internship experience and duration.",
    stage: "Experience",
    icon: "🏅",
  },
  {
    id: "COMPLETION_CERTIFICATE",
    title: "Completion Certificate",
    description: "Official certificate after successful completion.",
    stage: "Certificate",
    icon: "📜",
  },
];

function Letters() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedDocument, setSelectedDocument] = useState("all");
  const [letters, setLetters] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingLetters, setLoadingLetters] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch students
  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    try {
      setLoadingStudents(true);
      setError("");

      const response = await api.get("/students");

      const data = response.data?.students || response.data?.data || [];

      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Students loading error:", err);
      setError(
        err.response?.data?.message || "Unable to load students."
      );
    } finally {
      setLoadingStudents(false);
    }
  }

  // Fetch selected student's letters
  useEffect(() => {
    if (selectedStudent) {
      fetchStudentLetters(selectedStudent);
    } else {
      setLetters([]);
    }
  }, [selectedStudent]);

  async function fetchStudentLetters(studentId) {
    try {
      setLoadingLetters(true);
      setError("");

      const response = await api.get(
        `/students/${studentId}/letters`
      );

      const data =
        response.data?.letters ||
        response.data?.student?.letters ||
        [];

      setLetters(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Letters loading error:", err);
      setLetters([]);
      setError(
        err.response?.data?.message ||
          "Unable to load student letters."
      );
    } finally {
      setLoadingLetters(false);
    }
  }

  function getLetter(letterType) {
    return letters.find(
      (letter) => letter.letterType === letterType
    );
  }

  // Generate letter
  async function handleGenerate(document) {
    if (!selectedStudent) {
      setError("Please select a student first.");
      return;
    }

    try {
      setActionLoading(`generate-${document.id}`);
      setMessage("");
      setError("");

      const response = await api.post(
        `/students/${selectedStudent}/letters/${document.id}/generate`
      );

      setMessage(
        response.data?.message ||
          `${document.title} generated successfully.`
      );

      await fetchStudentLetters(selectedStudent);
    } catch (err) {
      console.error("Letter generation error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to generate letter."
      );
    } finally {
      setActionLoading("");
    }
  }

  // Send letter email
  async function handleSend(document) {
    if (!selectedStudent) {
      setError("Please select a student first.");
      return;
    }

    try {
      setActionLoading(`send-${document.id}`);
      setMessage("");
      setError("");

      const response = await api.post(
        `/students/${selectedStudent}/letters/${document.id}/send`
      );

      setMessage(
        response.data?.message ||
          `${document.title} email sent successfully.`
      );

      await fetchStudentLetters(selectedStudent);
    } catch (err) {
      console.error("Letter email error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to send letter email."
      );
    } finally {
      setActionLoading("");
    }
  }

  // Download letter
  function handleDownload(letter) {
    if (!letter?.documentUrl) {
      setError("PDF is not available for download.");
      return;
    }

    const fileUrl = letter.documentUrl.startsWith("http")
      ? letter.documentUrl
      : `http://localhost:5000${letter.documentUrl}`;

    window.open(fileUrl, "_blank", "noopener,noreferrer");
  }

  const filteredDocuments =
    selectedDocument === "all"
      ? documents
      : documents.filter(
          (doc) => doc.id === selectedDocument
        );

  function getStatus(letter) {
    if (!letter) return "Not Generated";

    return letter.generated ? "Generated" : "Not Generated";
  }

  return (
    <div className="dashboard-page letters-page">
      <div className="page-header">
        <div>
          <h1>Letters & Documents</h1>
          <p>
            Manage student internship letters and certificates.
          </p>
        </div>
      </div>

      {/* Student selection */}
      <div className="letters-toolbar">
        <div className="letters-field">
          <label htmlFor="studentSelect">
            Select Student
          </label>

          <select
            id="studentSelect"
            value={selectedStudent}
            onChange={(event) => {
              setSelectedStudent(event.target.value);
              setMessage("");
              setError("");
            }}
            disabled={loadingStudents}
          >
            <option value="">
              {loadingStudents
                ? "Loading students..."
                : "Select a student"}
            </option>

            {students.map((student) => (
              <option
                key={student._id}
                value={student._id}
              >
                {student.firstName} {student.lastName} (
                {student.email})
              </option>
            ))}
          </select>
        </div>

        <div className="letters-field">
          <label htmlFor="documentFilter">
            Filter Document
          </label>

          <select
            id="documentFilter"
            value={selectedDocument}
            onChange={(event) =>
              setSelectedDocument(event.target.value)
            }
          >
            <option value="all">All Documents</option>

            {documents.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedStudent && !loadingStudents && (
        <p className="letter-message">
          Please select a student to view their letters.
        </p>
      )}

      {loadingLetters && (
        <p className="letter-message">
          Loading student letters...
        </p>
      )}

      {/* Letter cards */}
      <div className="letters-grid">
        {filteredDocuments.map((document) => {
          const letter = getLetter(document.id);
          const generated = Boolean(letter?.generated);
          const generating =
            actionLoading === `generate-${document.id}`;
          const sending =
            actionLoading === `send-${document.id}`;

          return (
            <div className="letter-card" key={document.id}>
              <div className="letter-card-top">
                <span className="letter-icon">
                  {document.icon}
                </span>

                <span className="letter-stage">
                  {document.stage}
                </span>
              </div>

              <h3>{document.title}</h3>

              <p>{document.description}</p>

              <div className="letter-card-status">
                <span
                  className={
                    generated
                      ? "status-generated"
                      : "status-pending"
                  }
                >
                  {getStatus(letter)}
                </span>
              </div>

              {letter?.emailStatus && (
                <p>
                  Email: {letter.emailStatus}
                </p>
              )}

              <div className="letter-card-actions">
                <button
                  type="button"
                  className="letter-generate-btn"
                  onClick={() => handleGenerate(document)}
                  disabled={
                    !selectedStudent ||
                    generating ||
                    sending ||
                    generated
                  }
                >
                  {generating
                    ? "Generating..."
                    : generated
                      ? "Generated"
                      : "Generate Letter"}
                </button>

                <button
                  type="button"
                  className="letter-send-btn"
                  onClick={() => handleSend(document)}
                  disabled={
                    !selectedStudent ||
                    !generated ||
                    sending ||
                    generating
                  }
                >
                  {sending ? "Sending..." : "Send Email"}
                </button>

                {generated && letter?.documentUrl && (
                  <button
                    type="button"
                    className="letter-generate-btn"
                    onClick={() => handleDownload(letter)}
                  >
                    Download PDF
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {message && (
        <p className="letter-message" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="letter-message" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default Letters;
