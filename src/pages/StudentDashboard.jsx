
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import WelcomeBanner from '../components/WelcomeBanner';
import ProgramCard from '../components/ProgramCard';
import UpcomingClasses from '../components/UpcomingClasses';
import LearningMaterials from '../components/LearningMaterials';
import AssignmentsTable from '../components/AssignmentsTable';

import { assignmentAPI } from '../services/api';

import {
  program,
  upcomingClasses,
  learningMaterials,
} from '../data/dashboardData';

export default function StudentDashboard() {
  const { searchTerm = '', user } = useOutletContext();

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
          'Unable to load assignments'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const filteredClasses = upcomingClasses.filter((item) =>
    item.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.mentor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMaterials = learningMaterials.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAssignments = assignments
    .filter((item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.status.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map((item) => ({
      ...item,
      id: item._id,
      dueDate: item.deadline
        ? new Date(item.deadline).toLocaleDateString()
        : 'Not specified',
      action: 'View Details',
    }));

  return (
    <>
      <WelcomeBanner
        firstName={user?.firstName || user?.name || 'Student'}
      />

      <div className="content-grid">
        <div className="content-main">
          <ProgramCard program={program} />
          <UpcomingClasses classes={filteredClasses} />
        </div>

        <div className="content-side">
          <LearningMaterials items={filteredMaterials} />

          {loading ? (
            <section className="info-card">
              <p>Loading assignments...</p>
            </section>
          ) : error ? (
            <section className="info-card">
              <p>{error}</p>
            </section>
          ) : (
            <AssignmentsTable items={filteredAssignments} />
          )}
        </div>
      </div>
    </>
  );
}
