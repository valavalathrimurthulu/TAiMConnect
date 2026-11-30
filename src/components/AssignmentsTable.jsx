
import { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';

const statusClass = {
  Assigned: 'status-pending',
  Submitted: 'status-submitted',
  Approved: 'status-submitted',
  Rejected: 'status-not-started',
};

export default function AssignmentsTable({ items = [] }) {
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  return (
    <>
      <section className="info-card">
        <div className="section-head">
          <div>
            <p className="card-label">My Assignments</p>
            <h2>Track your work</h2>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan="4">No assignments available.</td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id || item._id}>
                    <td>{item.title}</td>

                    <td>{item.dueDate}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          statusClass[item.status] || 'status-pending'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="table-action"
                        onClick={() => setSelectedAssignment(item)}
                      >
                        View Details
                        <ExternalLink size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedAssignment && (
        <div
          className="assignment-modal-overlay"
          onClick={() => setSelectedAssignment(null)}
        >
          <div
            className="assignment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="section-head">
              <div>
                <p className="card-label">Assignment Details</p>
                <h2>{selectedAssignment.title}</h2>
              </div>

              <button
                type="button"
                className="table-action"
                onClick={() => setSelectedAssignment(null)}
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="page-card-body">
              <p>
                <strong>Description:</strong>
                {' '}
                {selectedAssignment.description || 'No description available'}
              </p>

              <p>
                <strong>Due Date:</strong>
                {' '}
                {selectedAssignment.dueDate}
              </p>

              <p>
                <strong>Status:</strong>
                {' '}
                {selectedAssignment.status}
              </p>

              {selectedAssignment.submittedAt && (
                <p>
                  <strong>Submitted At:</strong>
                  {' '}
                  {new Date(
                    selectedAssignment.submittedAt
                  ).toLocaleDateString()}
                </p>
              )}

              {selectedAssignment.githubLink && (
                <p>
                  <strong>GitHub Link:</strong>
                  {' '}
                  <a
                    href={selectedAssignment.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Repository
                  </a>
                </p>
              )}

              {selectedAssignment.submissionFile?.fileUrl && (
                <p>
                  <strong>Submitted File:</strong>
                  {' '}
                  <a
                    href={selectedAssignment.submissionFile.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {selectedAssignment.submissionFile.fileName || 'View File'}
                  </a>
                </p>
              )}

              {selectedAssignment.adminFeedback && (
                <p>
                  <strong>Admin Feedback:</strong>
                  {' '}
                  {selectedAssignment.adminFeedback}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
