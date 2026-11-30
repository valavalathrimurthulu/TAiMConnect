
import { useState } from 'react';

import {
  Navigate,
  Outlet,
} from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

import { getCurrentUser } from '../data/auth';

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role?.toLowerCase() !== 'admin') {
    if (user.role?.toLowerCase() === 'student') {
      return <Navigate to="/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  const adminMenuItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      path: '/admin/dashboard',
    },
    {
      key: 'students',
      label: 'Student Details',
      path: '/admin/dashboard/students',
    },
    {
      key: 'assignments',
      label: 'Assignments',
      path: '/admin/dashboard/assignments',
    },
    {
      key: 'certificates',
      label: 'Certificates',
      path: '/admin/dashboard/certificates',
    },
  ];

  return (
    <div className="dashboard-shell">

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        items={adminMenuItems}
      />

      <div className="dashboard-main">

        <Header
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          setMobileOpen={setMobileOpen}
          user={user}
        />

        <main className="dashboard-content">
          <Outlet context={{ searchTerm, user }} />
        </main>

      </div>

    </div>
  );
}
