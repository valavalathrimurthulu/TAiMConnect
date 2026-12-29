
import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

export default function ProfilePage() {
  const { user, updateProfile } = useOutletContext();

  const fileInputRef = useRef(null);

  const studentName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.name ||
    'Student';

  const [isEditing, setIsEditing] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const profileImage = user?.profileImage || user?.photo || '';

  const imageUrl = preview || (
    profileImage
      ? profileImage.startsWith('http')
        ? profileImage
        : `http://localhost:5000${profileImage.startsWith('/') ? '' : '/'}${profileImage}`
      : ''
  );

  useEffect(() => {
    setPhone(user?.phoneNumber || user?.phone || '');
    setAddress(user?.location || user?.address || '');
  }, [user]);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Open photo selection window
  const openPhotoPicker = () => {
    fileInputRef.current?.click();
  };

  // Select profile photo
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select JPG, PNG or WEBP image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Photo size should not exceed 5 MB.');
      event.target.value = '';
      return;
    }

    setError('');
    setSuccess('');

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  // Save profile
  const handleSave = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!phone.trim()) {
      setError('Please enter your phone number.');
      return;
    }

    if (!address.trim()) {
      setError('Please enter your address.');
      return;
    }

    if (typeof updateProfile !== 'function') {
      setError('Profile update API is not connected.');
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append('phoneNumber', phone.trim());
      formData.append('location', address.trim());

      if (photo) {
        formData.append('profileImage', photo);
      }

      await updateProfile(formData);

      setPhoto(null);
      setPreview('');
      setIsEditing(false);
      setSuccess('Profile updated successfully.');

    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setPhone(user?.phoneNumber || user?.phone || '');
    setAddress(user?.location || user?.address || '');
    setPhoto(null);
    setPreview('');
    setError('');
    setSuccess('');
    setIsEditing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <section className="page-panel">

      <p className="card-label">Student Profile</p>

      <div className="student-profile-card">

        {/* PROFILE HEADER */}

        <div className="student-profile-header">

          {imageUrl ? (
            <img
              src={imageUrl}
              alt={studentName}
              className="student-profile-photo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="student-profile-placeholder">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
            </div>
          )}

          <div className="student-profile-name">

            <h2>{studentName}</h2>

            <p>Student Photo</p>

            {isEditing && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  style={{ display: 'none' }}
                  disabled={saving}
                />

                <button
                  type="button"
                  className="profile-photo-upload"
                  onClick={openPhotoPicker}
                  disabled={saving}
                >
                  Change Photo
                </button>
              </>
            )}

          </div>

          {!isEditing && (
            <button
              type="button"
              className="profile-edit-btn"
              onClick={() => {
                setError('');
                setSuccess('');
                setIsEditing(true);
              }}
            >
              Edit Profile
            </button>
          )}

        </div>

        {/* PROFILE FORM */}

        <form onSubmit={handleSave}>

          <div className="student-profile-info">

            {/* FULL NAME */}

            <div className="profile-info-item">

              <span className="profile-info-icon">
                <svg viewBox="0 0 24 24" fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                </svg>
              </span>

              <div className="profile-info-content">
                <h3>Full Name</h3>
                <p>{studentName}</p>
              </div>

            </div>

            {/* EMAIL */}

            <div className="profile-info-item">

              <span className="profile-info-icon">
                <svg viewBox="0 0 24 24" fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
              </span>

              <div className="profile-info-content">
                <h3>Email Address</h3>
                <p>{user?.email || 'Not provided'}</p>
              </div>

            </div>

            {/* PHONE NUMBER */}

            <div className="profile-info-item">

              <span className="profile-info-icon">
                <svg viewBox="0 0 24 24" fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2
                    19.8 19.8 0 0 1-8.63-3.07
                    19.5 19.5 0 0 1-6-6
                    19.8 19.8 0 0 1-3.07-8.67
                    A2 2 0 0 1 4.11 2h3
                    a2 2 0 0 1 2 1.72
                    l.4 2.9a2 2 0 0 1-.57 1.7L7.1 9.1
                    a16 16 0 0 0 7.8 7.8l.8-1.84
                    a2 2 0 0 1 1.7-.57l2.9.4
                    A2 2 0 0 1 22 16.92Z" />
                </svg>
              </span>

              <div className="profile-info-content">

                <h3>Phone Number</h3>

                {isEditing ? (
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    maxLength={20}
                    required
                  />
                ) : (
                  <p>{phone || 'Not provided'}</p>
                )}

              </div>

            </div>

            {/* ADDRESS */}

            <div className="profile-info-item">

              <span className="profile-info-icon">
                <svg viewBox="0 0 24 24" fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>

              <div className="profile-info-content">

                <h3>Address</h3>

                {isEditing ? (
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your address"
                    rows={3}
                    required
                  />
                ) : (
                  <p>{address || 'Not provided'}</p>
                )}

              </div>

            </div>

          </div>

          {error && (
            <p className="profile-error">{error}</p>
          )}

          {success && (
            <p className="profile-success">{success}</p>
          )}

          {/* EDIT ACTIONS */}

          {isEditing && (
            <div className="profile-edit-actions">

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </div>
          )}

        </form>

      </div>

    </section>
  );
}
