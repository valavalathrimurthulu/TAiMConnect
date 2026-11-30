
import { useEffect, useState } from "react";
import { getToken } from "../data/auth";
import "./certificate.css";

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL;

  // Fetch Student Certificates
  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const token = getToken();

        const response = await fetch(
          `${API_URL}/certificates/my`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch certificates"
          );
        }

        // Display only Full Stack Python certificate
        setCertificates(
          (data.certificates || []).filter(
            (certificate) =>
              certificate.courseName === "Full Stack Python"
          )
        );

      } catch (err) {
        console.error("Certificate Fetch Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, [API_URL]);

  // Download Certificate PDF
  const downloadCertificate = async (certificateId) => {
    try {
      setDownloadingId(certificateId);

      const token = getToken();

      const response = await fetch(
        `${API_URL}/certificates/download/${encodeURIComponent(certificateId)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.message || "Certificate download failed"
        );
      }

      const blob = await response.blob();
      const pdfUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = `${certificateId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(pdfUrl);
      }, 1000);

    } catch (err) {
      console.error("Certificate Download Error:", err);
      alert(err.message || "Unable to download certificate");
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <section className="page-panel">
        <p className="card-label">Certificates</p>
        <h2>My Certificates</h2>
        <p>Loading certificates...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-panel">
        <p className="card-label">Certificates</p>
        <h2>My Certificates</h2>
        <p>{error}</p>
      </section>
    );
  }

  return (
    <section className="page-panel">
      <p className="card-label">Certificates</p>
      <h2>My Certificates</h2>

      <div className="page-card-body">
        {certificates.length === 0 ? (
          <p>No Full Stack Python certificate available.</p>
        ) : (
          certificates.map((certificate) => (
            <div
              className="certificate-card"
              key={certificate._id}
            >
              <h3>{certificate.courseName}</h3>

              <p>
                Student Name: {certificate.studentName}
              </p>

              <p>
                Status:{" "}
                <strong className="certificate-earned">
                  Earned
                </strong>
              </p>

              <p>
                Certificate ID: {certificate.certificateId}
              </p>

              <p>
                Completion Date:{" "}
                {certificate.completionDate
                  ? new Date(
                      certificate.completionDate
                    ).toLocaleDateString("en-GB")
                  : "N/A"}
              </p>

              <p>
                Issue Date:{" "}
                {certificate.issueDate
                  ? new Date(
                      certificate.issueDate
                    ).toLocaleDateString("en-GB")
                  : "N/A"}
              </p>

              <button
                type="button"
                onClick={() =>
                  downloadCertificate(certificate.certificateId)
                }
                disabled={
                  downloadingId === certificate.certificateId
                }
              >
                {downloadingId === certificate.certificateId
                  ? "Downloading..."
                  : "Download Certificate"}
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
