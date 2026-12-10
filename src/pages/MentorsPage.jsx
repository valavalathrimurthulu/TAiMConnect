
import { useOutletContext } from 'react-router-dom';
import {
  BriefcaseBusiness,
  BookOpen,
  Brain,
  Award,
} from 'lucide-react';

export default function MentorsPage({ adminMode = false }) {
  const { searchTerm = '' } = useOutletContext() || {};

  const mentors = [
    {
      id: 1,
      name: 'Srikanth',
      role: 'Senior Career Guide',
      experience: '30+ Years Experience',
      expertise:
        'Career Planning, Goal Setting, Career Roadmaps',
      description:
        'Provides personalized career guidance, helps students define their career goals, and creates clear learning and career roadmaps for professional growth.',
      icon: BriefcaseBusiness,
    },
    {
      id: 2,
      name: 'Akhil',
      role: 'AI Mentor & Technology Specialist',
      experience: '10+ Years Experience',
      expertise:
        'AI Tools, AI Technologies, Project Guidance',
      description:
        'Guides students in exploring AI tools and emerging AI technologies, while providing practical project guidance and helping them apply AI concepts to real-world projects.',
      icon: Brain,
    },
    {
      id: 3,
      name: 'Priyanka',
      role: 'IT Industry & Professional Mentor',
      experience: '6+ Years Experience',
      expertise:
        'IT Industry Knowledge, Professional Development, Career Guidance',
      description:
        'Shares IT industry knowledge, provides professional guidance, and helps students understand workplace expectations, industry practices, and career development opportunities.',
      icon: Award,
    },
  ];

  const filteredMentors = mentors.filter((mentor) =>
    `${mentor.name} ${mentor.role} ${mentor.experience} ${mentor.expertise} ${mentor.description}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="page-container">

      <div className="page-header">
        <h1>
          {adminMode ? 'Mentor Management' : 'Meet Our Mentors'}
        </h1>

        <p>
          Learn from experienced professionals and industry experts.
        </p>
      </div>

      <div className="mentors-grid">

        {filteredMentors.length > 0 ? (
          filteredMentors.map((mentor) => {
            const Icon = mentor.icon;

            return (
              <div
                key={mentor.id}
                className="support-card mentor-card"
              >

                <div className="mentor-avatar">
                  <Icon size={30} />
                </div>

                <h3>{mentor.name}</h3>

                <p className="mentor-role">
                  {mentor.role}
                </p>

                <p>
                  <strong>Experience:</strong>
                  {' '}{mentor.experience}
                </p>

                <p>
                  <strong>Expertise:</strong>
                  {' '}{mentor.expertise}
                </p>

                <p className="mentor-description">
                  {mentor.description}
                </p>

              </div>
            );
          })
        ) : (
          <p>No mentors found.</p>
        )}

      </div>

    </div>
  );
}
