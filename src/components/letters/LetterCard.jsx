
import React from "react";

function LetterCard({
    title,
    description,
    status = "Pending",
    icon = "📄",
    onGenerate,
    onSend,
    onView,
    onDownload,
    showAdminActions = false,
    showStudentActions = false,
    isGenerating = false,
    isSending = false,
    documentUrl = "",
    letterNumber = ""
}) {
    const normalizedStatus = String(status).toLowerCase();

    const isAvailable =
        normalizedStatus === "available" ||
        normalizedStatus === "generated";

    const isPending = normalizedStatus === "pending";

    return (
        <div className="letter-card">

            {/* Card Header */}
            <div className="letter-card-top">
                <div className="letter-icon">
                    {icon}
                </div>

                <span
                    className={`letter-card-status ${
                        isAvailable
                            ? "status-available"
                            : "status-pending"
                    }`}
                >
                    {status}
                </span>
            </div>

            {/* Letter Details */}
            <div className="letter-card-content">
                <h3>{title}</h3>

                <p>{description}</p>

                {letterNumber && (
                    <p className="letter-number">
                        Letter No: {letterNumber}
                    </p>
                )}
            </div>

            {/* Admin Actions */}
            {showAdminActions && (
                <div className="letter-card-actions">

                    <button
                        type="button"
                        className="letter-generate-btn"
                        onClick={onGenerate}
                        disabled={
                            isGenerating ||
                            isSending ||
                            isAvailable ||
                            !onGenerate
                        }
                    >
                        {isGenerating
                            ? "Generating..."
                            : isAvailable
                                ? "Generated"
                                : "Generate Letter"}
                    </button>

                    <button
                        type="button"
                        className="letter-send-btn"
                        onClick={onSend}
                        disabled={
                            isGenerating ||
                            isSending ||
                            !isAvailable ||
                            !documentUrl ||
                            !onSend
                        }
                    >
                        {isSending
                            ? "Sending..."
                            : "Send Email"}
                    </button>

                </div>
            )}

            {/* Student Actions */}
            {showStudentActions && (
                <div className="letter-card-actions">

                    <button
                        type="button"
                        className="letter-generate-btn"
                        disabled={!isAvailable || !documentUrl || !onView}
                        onClick={onView}
                    >
                        View PDF
                    </button>

                    <button
                        type="button"
                        className="letter-send-btn"
                        disabled={!isAvailable || !documentUrl || !onDownload}
                        onClick={onDownload}
                    >
                        Download
                    </button>

                </div>
            )}

            {/* Pending Information */}
            {showStudentActions && isPending && (
                <p className="letter-pending-message">
                    This document is not available yet.
                </p>
            )}

        </div>
    );
}

export default LetterCard;
