
import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

import { getCurrentUser } from '../data/auth';
import { adminSidebarItems } from '../data/dashboardData';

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

  return (
    <div className="dashboard-shell">

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        items={adminSidebarItems}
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
