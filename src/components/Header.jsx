
import { useState, useEffect, useCallback } from 'react';

import {
  Bell,
  Search,
  Menu,
  ChevronDown,
  CheckCheck,
  X,
} from 'lucide-react';

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export default function Header({
  searchTerm = '',
  setSearchTerm,
  setMobileOpen,
  user = {},
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const firstName = user.firstName || user.name?.split(' ')[0] || 'User';

  const lastName =
    user.lastName ||
    user.name?.split(' ').slice(1).join(' ') ||
    '';

  const fullName = `${firstName} ${lastName}`.trim();

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Fetch Notifications
  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please login again.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/notifications`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch notifications');
      }

      const notificationList = data.notifications || [];

      setNotifications(notificationList);
      setUnreadCount(
        data.unreadCount ??
        notificationList.filter((item) => !item.isRead).length
      );
    } catch (err) {
      console.error('Notification Error:', err);
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load Notifications when Header mounts
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Open / Close Notification Box
  const toggleNotifications = () => {
    const nextState = !showNotifications;
    setShowNotifications(nextState);

    if (nextState) {
      fetchNotifications();
    }
  };

  // Mark Single Notification as Read
  const markAsRead = async (notificationId) => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(
        `${API_URL}/notifications/${notificationId}/read`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to mark as read');
      }

      await fetchNotifications();
    } catch (err) {
      console.error('Mark Read Error:', err);
      setError(err.message);
    }
  };

  // Mark All Notifications as Read
  const markAllAsRead = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(
        `${API_URL}/notifications/read-all`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update notifications');
      }

      await fetchNotifications();
    } catch (err) {
      console.error('Mark All Read Error:', err);
      setError(err.message);
    }
  };

  return (
    <header className="topbar">

      <div className="topbar-left">
        <button
          type="button"
          className="menu-button"
          aria-label="Open menu"
          onClick={() => setMobileOpen?.(true)}
        >
          <Menu size={18} />
        </button>

        <label className="search-wrap" htmlFor="dashboard-search">
          <Search size={16} />

          <input
            id="dashboard-search"
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm?.(event.target.value)}
            placeholder="Search courses, materials, or announcements..."
          />
        </label>
      </div>

      <div
        className="topbar-right"
        style={{ position: 'relative' }}
      >

        {/* Notification Button */}
        <button
          type="button"
          className="notification-button"
          aria-label="Notifications"
          aria-expanded={showNotifications}
          onClick={toggleNotifications}
        >
          <Bell size={18} />

          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Notification Dropdown */}
        {showNotifications && (
          <div
            style={{
              position: 'absolute',
              top: '48px',
              right: 0,
              width: '340px',
              maxWidth: '90vw',
              background: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              boxShadow: '0 8px 25px rgba(0,0,0,0.12)',
              zIndex: 1000,
              color: '#1f2937',
            }}
          >

            {/* Dropdown Header */}
            <div
              style={{
                padding: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #e5e7eb',
              }}
            >
              <div>
                <strong>Notifications</strong>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                  {unreadCount} unread
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    title="Mark all as read"
                    onClick={markAllAsRead}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      color: '#2563eb',
                    }}
                  >
                    <CheckCheck size={19} />
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setShowNotifications(false)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Notification List */}
            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>

              {loading && (
                <p style={{ padding: '18px', textAlign: 'center' }}>
                  Loading notifications...
                </p>
              )}

              {!loading && error && (
                <p style={{
                  padding: '18px',
                  textAlign: 'center',
                  color: '#dc2626',
                  fontSize: '13px',
                }}>
                  {error}
                </p>
              )}

              {!loading && !error && notifications.length === 0 && (
                <p style={{
                  padding: '25px 15px',
                  textAlign: 'center',
                  color: '#6b7280',
                }}>
                  No notifications yet.
                </p>
              )}

              {!loading && notifications.map((item) => (
                <div
                  key={item._id}
                  onClick={() => {
                    if (!item.isRead) {
                      markAsRead(item._id);
                    }
                  }}
                  style={{
                    padding: '14px',
                    borderBottom: '1px solid #f1f5f9',
                    background: item.isRead ? '#ffffff' : '#eff6ff',
                    cursor: item.isRead ? 'default' : 'pointer',
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}>
                    <strong style={{ fontSize: '14px' }}>
                      {item.title}
                    </strong>

                    {!item.isRead && (
                      <span style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#2563eb',
                        flexShrink: 0,
                        marginTop: '5px',
                      }} />
                    )}
                  </div>

                  <p style={{
                    fontSize: '13px',
                    color: '#4b5563',
                    margin: '6px 0',
                  }}>
                    {item.message}
                  </p>

                  <span style={{
                    fontSize: '11px',
                    color: '#9ca3af',
                  }}>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : ''}
                  </span>
                </div>
              ))}

            </div>
          </div>
        )}

        {/* User Profile */}
        <div
          className="profile-box"
          aria-label={`${fullName}, ${user.role || 'Student'}`}
        >
          <div className="avatar">{initials || 'U'}</div>

          <div className="profile-meta">
            <strong>{fullName}</strong>
            <span>{user.role || 'Student'}</span>
          </div>

          <ChevronDown size={16} />
        </div>

      </div>
    </header>
  );
}
