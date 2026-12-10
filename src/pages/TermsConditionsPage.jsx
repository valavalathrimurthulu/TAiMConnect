
import { ShieldCheck } from 'lucide-react';

export default function TermsConditionsPage() {
  const sections = [
    {
      title: 'Attendance & Learning',
      points: [
        'Students must attend scheduled classes regularly and be punctual.',
        'Students must complete daily learning activities and actively participate in training sessions.'
      ]
    },
    {
      title: 'Assignments & Projects',
      points: [
        'Students must complete and submit assignments within the given deadlines.',
        'Students must actively participate in practical sessions and real-time projects.',
        'Students must submit their own original work and avoid plagiarism.'
      ]
    },
    {
      title: 'Weekly Reviews & Progress',
      points: [
        'Students must submit weekly progress reports on time.',
        'Students must share their learning progress, completed tasks and challenges.',
        'Students should follow mentor feedback and continuously improve their performance.'
      ]
    },
    {
      title: 'Mentor Guidance & Communication',
      points: [
        'Students must respect mentors, trainers, administrators and fellow students.',
        'Students must maintain professional communication and follow mentor guidance.'
      ]
    },
    {
      title: 'Discipline & Account Security',
      points: [
        'Students must maintain discipline and professional behaviour throughout the program.',
        'Students must not share their login credentials or misuse the platform.'
      ]
    },
    {
      title: 'Career Development',
      points: [
        'Students should actively work towards their career goals and improve their technical skills.',
        'Students should participate in career guidance, mock interviews and other professional development activities.'
      ]
    },
    {
      title: 'Student Responsibilities',
      points: [
        'Students are responsible for their learning progress and must follow all TAiM Connect guidelines throughout the program.'
      ]
    }
  ];

  return (
    <div className="page-container terms-page">

      <div className="page-header">
        <h1>Terms & Conditions</h1>
        <p>Student Responsibilities, Rules & Regulations</p>
      </div>

      <div className="terms-card">

        <p className="terms-intro">
          All students enrolled in TAiM Connect are expected
          to follow these guidelines to maintain discipline,
          improve their skills and achieve their career goals.
        </p>

        <div className="terms-table-wrapper">
          <table className="terms-table">

            <thead>
              <tr>
                <th>S.No</th>
                <th>Section</th>
                <th>Student Responsibilities</th>
              </tr>
            </thead>

            <tbody>
              {sections.map((section, index) => (
                <tr key={section.title}>
                  <td className="terms-serial">
                    {index + 1}
                  </td>

                  <td className="terms-section-name">
                    <strong>{section.title}</strong>
                  </td>

                  <td className="terms-responsibility">
                    <ul>
                      {section.points.map((point, pointIndex) => (
                        <li key={pointIndex}>{point}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

        <div className="terms-final-block">

          <div className="terms-brand">
            <ShieldCheck size={38} />
            <h2>TAiM CONNECT</h2>
          </div>

          <h3>STUDENT TERMS & CONDITIONS</h3>

          <div className="terms-acknowledgement">
            <ShieldCheck size={25} />

            <div>
              <h3>Final Acknowledgement</h3>
              <p>
                By accepting these Terms & Conditions, students
                confirm that they have read, understood and agreed
                to follow the above responsibilities.
              </p>
            </div>
          </div>

          <div className="terms-footer">
            <h3>TAiM Connect</h3>
            <p>Learn, Build, Grow & Succeed.</p>
          </div>

        </div>

      </div>
    </div>
  );
}
