
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

// Authentication
import Login from './components/login.jsx';
import Register from './components/Register.jsx';

// Layouts
import StudentLayout from './layouts/StudentLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

// Student Pages
import StudentDashboard from './pages/StudentDashboard.jsx';
import MyProgram from './pages/MyProgram.jsx';
import CurriculumPage from './pages/CurriculumPage.jsx';
import LiveClasses from './pages/LiveClasses.jsx';
import LearningMaterialsPage from './pages/LearningMaterialsPage.jsx';
import AssignmentsPage from './pages/AssignmentsPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import CertificatesPage from './pages/CertificatesPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import StudentChat from './pages/StudentChat.jsx';

// Admin Pages
import StudentsDetailsPage from './pages/StudentsDetailsPage.jsx';
import AdminMessages from './pages/AdminMessages.jsx';

// Common Feature Pages
import MentorsPage from './pages/MentorsPage.jsx';
import ContactDetailsPage from './pages/ContactDetailsPage.jsx';
import TermsConditionsPage from './pages/TermsConditionsPage.jsx';

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default Route */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Authentication Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ========================= */}
        {/* STUDENT ROUTES */}
        {/* ========================= */}

        <Route
          path="/dashboard"
          element={<StudentLayout />}
        >
          <Route index element={<StudentDashboard />} />

          <Route path="program" element={<MyProgram />} />

          {/* Student Curriculum - Read Only */}
          <Route
            path="curriculum"
            element={<CurriculumPage adminMode={false} />}
          />

          <Route path="live-classes" element={<LiveClasses />} />

          <Route path="materials" element={<LearningMaterialsPage />} />

          <Route path="assignments" element={<AssignmentsPage />} />

          <Route path="projects" element={<ProjectsPage />} />

          <Route path="certificates" element={<CertificatesPage />} />

          <Route path="profile" element={<ProfilePage />} />

          <Route path="messages" element={<StudentChat />} />

          {/* Student Additional Features */}
          <Route path="mentors" element={<MentorsPage />} />

          <Route path="contact" element={<ContactDetailsPage />} />

          <Route path="terms" element={<TermsConditionsPage />} />
        </Route>

        {/* ========================= */}
        {/* ADMIN ROUTES */}
        {/* ========================= */}

        <Route
          path="/admin/dashboard"
          element={<AdminLayout />}
        >
          {/* Admin Dashboard */}
          <Route
            index
            element={
              <div>
                <h1>Admin Dashboard</h1>
                <p>Welcome to TAiM Connect Admin Panel.</p>
              </div>
            }
          />

          <Route path="students" element={<StudentsDetailsPage />} />

          {/* Admin Curriculum Management */}
          <Route
            path="curriculum"
            element={<CurriculumPage adminMode={true} />}
          />

          <Route path="assignments" element={<AssignmentsPage />} />

          <Route path="certificates" element={<CertificatesPage />} />

          <Route path="messages" element={<AdminMessages />} />

          {/* Admin Additional Features */}
          <Route
            path="mentors"
            element={<MentorsPage adminMode={true} />}
          />

          <Route
            path="contact"
            element={<ContactDetailsPage adminMode={true} />}
          />

          <Route
            path="terms"
            element={<TermsConditionsPage adminMode={true} />}
          />
        </Route>

        {/* 404 / Invalid Routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
