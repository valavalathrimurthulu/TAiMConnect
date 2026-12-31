
import { Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import {
  getCurrentUser,
  getToken,
  saveCurrentUser
} from '../data/auth';
import API from '../services/api';

export default function StudentLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [user, setUser] = useState(() => getCurrentUser());

  // =====================================
  // FETCH STUDENT PROFILE
  // =====================================

  useEffect(() => {
    let isMounted = true;

    const fetchStudentProfile = async () => {
      try {
        const response = await API.get('/my-program');

        if (!isMounted) return;

        const student = response.data?.student;

        if (!student) return;

        const currentUser = getCurrentUser() || {};

        const updatedUser = {
          ...currentUser,

          name:
            `${student.firstName || ''} ${student.lastName || ''}`.trim() ||
            currentUser.name ||
            '',

          firstName: student.firstName || '',
          lastName: student.lastName || '',

          email: student.email || currentUser.email || '',

          phone: student.phoneNumber || currentUser.phone || '',
          phoneNumber: student.phoneNumber || '',

          address: student.location || currentUser.address || '',
          location: student.location || '',

          profileImage:
            student.profileImage || currentUser.profileImage || '',

          role: currentUser.role || 'student'
        };

        const token = getToken();

        if (token) {
          saveCurrentUser(updatedUser, token);
        }

        setUser(updatedUser);
      } catch (error) {
        console.error(
          'Unable to fetch student profile:',
          error.response?.data?.message || error.message
        );
      }
    };

    fetchStudentProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // =====================================
  // UPDATE STUDENT PROFILE
  // =====================================

  const updateProfile = async (formData) => {
    try {
      const response = await API.put(
        '/my-program/profile',
        formData
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || 'Profile update failed'
        );
      }

      const currentUser = getCurrentUser() || {};

      const updatedUserData = response.data.user || {};
      const student = response.data.student || {};

      const updatedUser = {
        ...currentUser,
        ...updatedUserData,

        name:
          updatedUserData.name ||
          `${student.firstName || ''} ${student.lastName || ''}`.trim() ||
          currentUser.name ||
          '',

        firstName: student.firstName || currentUser.firstName || '',
        lastName: student.lastName || currentUser.lastName || '',

        email:
          updatedUserData.email ||
          student.email ||
          currentUser.email ||
          '',

        phone:
          updatedUserData.phone ||
          student.phoneNumber ||
          currentUser.phone ||
          '',

        phoneNumber:
          student.phoneNumber ||
          updatedUserData.phone ||
          currentUser.phoneNumber ||
          '',

        address:
          updatedUserData.address ||
          student.location ||
          currentUser.address ||
          '',

        location:
          student.location ||
          updatedUserData.address ||
          currentUser.location ||
          '',

        profileImage:
          updatedUserData.profileImage ||
          student.profileImage ||
          currentUser.profileImage ||
          '',

        role: currentUser.role || 'student'
      };

      const token = getToken();

      if (token) {
        saveCurrentUser(updatedUser, token);
      }

      setUser(updatedUser);

      return updatedUser;
    } catch (error) {
      console.error(
        'Profile Update Error:',
        error.response?.data?.message || error.message
      );

      throw new Error(
        error.response?.data?.message ||
        error.message ||
        'Unable to update profile'
      );
    }
  };

  // =====================================
  // AUTHENTICATION CHECK
  // =====================================

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role?.toLowerCase() !== 'student') {
    if (user.role?.toLowerCase() === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  // =====================================
  // STUDENT LAYOUT
  // =====================================

  return (
    <div className="dashboard-shell">

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="dashboard-main">

        <Header
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          setMobileOpen={setMobileOpen}
          user={user}
        />

        <main className="dashboard-content">

          <Outlet
            context={{
              searchTerm,
              user,
              updateProfile
            }}
          />

        </main>

      </div>
    </div>
  );
}
