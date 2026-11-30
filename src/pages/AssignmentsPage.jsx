
import { useEffect, useState } from 'react';
import { assignmentAPI } from '../services/api';

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await assignmentAPI.getMyAssignments();

        setAssignments(response.data.assignments || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load assignments. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  return (
    <section className="page-panel">
      <p className="card-label">Assignments</p>
      <h2>Submission Tracker</h2>

      <div className="page-card-body">

        {loading && <p>Loading assignments...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && assignments.length === 0 && (
          <p>No assignments available.</p>
        )}

        {!loading && !error && assignments.map((item) => (
          <div key={item._id}>
            <p>
              {item.title} — {item.status}
            </p>

            <p>
              Due Date: {
                item.deadline
                  ? new Date(item.deadline).toLocaleDateString()
                  : 'Not specified'
              }
            </p>

            {item.adminFeedback && (
              <p>Admin Feedback: {item.adminFeedback}</p>
            )}
          </div>
        ))}

      </div>
    </section>
  );
}
