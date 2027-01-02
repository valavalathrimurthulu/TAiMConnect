
import { NavLink, useNavigate } from 'react-router-dom';

import {
  LayoutDashboard,
  BookOpenText,
  BookOpen,
  Video,
  FolderOpen,
  FileText,
  BriefcaseBusiness,
  Award,
  UserRound,
  Users,
  MessageCircle,
  CircleHelp,
  LogOut,
  X,
  Contact,
  FileCheck,
  UserRoundCog,
} from 'lucide-react';

import { sidebarItems } from '../data/dashboardData';

import {
  clearCurrentUser,
  getCurrentUser
} from '../data/auth';

const iconMap = {
  dashboard: LayoutDashboard,

  program: BookOpenText,

  curriculum: BookOpen,

  'live-classes': Video,

  materials: FolderOpen,

  assignments: FileText,

  projects: BriefcaseBusiness,

  certificates: Award,

  messages: MessageCircle,

  students: Users,

  profile: UserRound,

  mentors: UserRoundCog,

  contact: Contact,

  terms: FileCheck,
};

export default function Sidebar({
  mobileOpen = false,
  setMobileOpen = () => {},
  items = sidebarItems,
}) {
  const navigate = useNavigate();

  const user = getCurrentUser();

  const isAdmin = user?.role?.toLowerCase() === 'admin';

  // Hide these menu items only for Admin
  const hiddenAdminItems = ['mentors', 'contact', 'terms'];

  const visibleItems = isAdmin
    ? items.filter(
        (item) => !hiddenAdminItems.includes(item.key)
      )
    : items;

  // ========================================
  // HANDLE LOGOUT
  // ========================================

  function handleLogout() {
    clearCurrentUser();

    setMobileOpen(false);

    navigate('/login', { replace: true });
  }

  // ========================================
  // SIDEBAR UI
  // ========================================

  return (
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>

      {/* SIDEBAR HEADER */}

      <div className="sidebar-header">

        <div className="brand-block" aria-label="TAiM Connect Logo">

          <span className="brand-mark">
            T
          </span>

          <div>
            <div className="brand-name">
              TAiM
            </div>

            <div className="brand-subtitle">
              Connect
            </div>
          </div>

        </div>

        <button
          type="button"
          className="mobile-close"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
        >
          <X size={18} />
        </button>

      </div>

      {/* SIDEBAR NAVIGATION */}

      <nav
        className="sidebar-nav"
        aria-label="Sidebar navigation"
      >

        {visibleItems.map((item) => {

          const Icon = iconMap[item.key];

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.key === 'dashboard'}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
            >

              {Icon && <Icon size={18} />}

              <span>
                {item.label}
              </span>

            </NavLink>
          );

        })}

      </nav>

      {/* SUPPORT CARD */}

      <div className="support-card">

        <div className="support-icon">
          <CircleHelp size={18} />
        </div>

        <div>

          <p className="support-title">
            Need Help?
          </p>

          <button
            type="button"
            className="support-button"
          >
            Get Support
          </button>

        </div>

      </div>

      {/* LOGOUT BUTTON */}

      <button
        type="button"
        className="logout-button"
        onClick={handleLogout}
      >

        <LogOut size={18} />

        <span>
          Log out
        </span>

      </button>

    </aside>
  );
}
