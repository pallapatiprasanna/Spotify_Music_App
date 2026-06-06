import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Profile.css';

function Profile() {
  const [user, setUser] = useState({
    username: localStorage.getItem('username') || '',
    email: '',
    profileImage: ''
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/auth/profile', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setUser(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const goBack = () => {
    navigate('/');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profileImage', file);

    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/auth/upload-profile-image', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setUser({ ...user, profileImage: response.data.imageUrl });
      setUploading(false);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image');
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <button className="btn-back" onClick={goBack}>← Back</button>
        <h1>Profile</h1>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-avatar">
            <div className="avatar-circle">
              {user.profileImage ? (
                <img src={`http://localhost:5000${user.profileImage}`} alt="Profile" className="avatar-image" />
              ) : (
                <div className="avatar-letter">
                  {user.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <label htmlFor="profile-upload" className="upload-label">
              {uploading ? '⏳' : '📷'}
            </label>
            <input
              id="profile-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div className="profile-info">
            <h2>{user.username}</h2>
            {user.role === 'admin' && (
              <span className="admin-badge">👑 Admin</span>
            )}
          </div>

          <div className="profile-stats">
            <div className="stat-item">
              <div className="stat-number">0</div>
              <div className="stat-label">Playlists</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">0</div>
              <div className="stat-label">Followers</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">0</div>
              <div className="stat-label">Following</div>
            </div>
          </div>

          <div className="profile-actions">
            <button className="btn-edit" onClick={() => navigate('/edit-profile')}>
              Edit Profile
            </button>
            {user.role === 'admin' && (
              <button className="btn-edit" onClick={() => navigate('/admin')}>
                👑 Admin Panel
              </button>
            )}
            <button className="btn-logout-profile" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
