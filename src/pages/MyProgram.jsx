
import { useEffect, useState } from 'react';
import './MyProgram.css';

export default function MyProgram() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyProgram = async () => {
      try {
        const token = localStorage.getItem('token');

        if (!token) {
          setError('Please login to view your program.');
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/my-program`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to fetch program details.'
          );
        }

        if (!data.student) {
          throw new Error('Student details not found.');
        }

        setStudent(data.student);
      } catch (error) {
        console.error('My Program API Error:', error);
        setError(error.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyProgram();
  }, []);

  const formatDate = (date) => {
    if (!date) return 'Not provided';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <section className="page-panel my-program-panel">
        <p className="card-label">My Program</p>
        <p>Loading your program details...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-panel my-program-panel">
        <p className="card-label">My Program</p>
        <p>{error}</p>
      </section>
    );
  }

  const programDetails = [
    {
      label: 'Duration',
      value: student.internshipDuration || 'Not provided',
    },
    {
      label: 'Batch',
      value: student.batchName || 'Not provided',
    },
    {
      label: 'Status',
      value: student.internshipStatus || 'Not provided',
      isStatus: true,
    },
    {
      label: 'Joining Date',
      value: formatDate(student.joiningDate),
    },
    {
      label: 'Candidate Type',
      value: student.candidateType || 'Not provided',
    },
    {
      label: 'Qualification',
      value: student.branch
        ? `B.Tech - ${student.branch}`
        : 'Not provided',
    },
    {
      label: 'College',
      value: student.collegeName || 'Not provided',
      isCollege: true,
    },
    {
      label: 'Present Skills',
      value: student.presentSkills?.length
        ? student.presentSkills.join(', ')
        : 'Not provided',
    },
  ];

  return (
    <section className="page-panel my-program-panel">
      <p className="card-label">My Program</p>

      <h2>{student.internshipDomain || 'Program Details'}</h2>

      <div className="program-table-container">
        <table className="program-table">
          <thead>
            <tr>
              <th>Field</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {programDetails.map((item) => (
              <tr key={item.label}>
                <td>{item.label}</td>

                <td
                  className={item.isCollege ? 'program-college' : ''}
                >
                  {item.isStatus ? (
                    <span className="program-status">
                      {item.value}
                    </span>
                  ) : (
                    item.value
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
