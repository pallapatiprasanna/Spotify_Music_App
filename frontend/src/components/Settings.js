import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Settings.css';

function Settings() {
  const [settings, setSettings] = useState({
    audioQuality: 'high',
    autoplay: true,
    showExplicit: true,
    downloadQuality: 'high',
    language: 'english',
    notifications: true,
    privateSession: false
  });
  const [userInfo, setUserInfo] = useState({
    username: '',
    email: '',
    subscription: 'free'
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserInfo();
    loadSettings();
  }, []);

  const fetchUserInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/auth/subscription', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserInfo(response.data);
    } catch (error) {
      console.error('Error fetching user info:', error);
    }
  };

  const loadSettings = () => {
    const saved = localStorage.getItem('spotifySettings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  };

  const handleSettingChange = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('spotifySettings', JSON.stringify(newSettings));
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      localStorage.clear();
      navigate('/login');
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      alert('Account deletion feature coming soon!');
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <button className="btn-back" onClick={() => navigate('/')}>
          ← Back
        </button>
        <h1>Settings</h1>
      </div>

      <div className="settings-content">
        {/* Account Section */}
        <div className="settings-section">
          <h2>Account</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Username</h3>
                <p>{userInfo.username}</p>
              </div>
              <button className="btn-secondary" onClick={() => navigate('/edit-profile')}>
                Edit Profile
              </button>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Email</h3>
                <p>{userInfo.email}</p>
              </div>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Subscription</h3>
                <p className={`subscription-badge ${userInfo.subscription}`}
                   onClick={() => userInfo.subscription === 'premium' && navigate('/premium')}
                   style={{ cursor: userInfo.subscription === 'premium' ? 'pointer' : 'default' }}
                >
                  {userInfo.subscription === 'premium' ? '✨ Premium' : 'Free'}
                </p>
              </div>
              {userInfo.subscription === 'free' && (
                <button className="btn-premium" onClick={() => navigate('/premium')}>
                  Upgrade
                </button>
              )}
              {userInfo.subscription === 'premium' && (
                <button className="btn-secondary" onClick={() => navigate('/premium')}>
                  Manage
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Audio Quality Section */}
        <div className="settings-section">
          <h2>Audio Quality</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Streaming quality</h3>
                <p>Higher quality uses more data</p>
              </div>
              <select 
                value={settings.audioQuality}
                onChange={(e) => handleSettingChange('audioQuality', e.target.value)}
                className="setting-select"
              >
                <option value="low">Low (96 kbps)</option>
                <option value="normal">Normal (160 kbps)</option>
                <option value="high">High (320 kbps)</option>
              </select>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Download quality</h3>
                <p>Quality of downloaded songs</p>
              </div>
              <select 
                value={settings.downloadQuality}
                onChange={(e) => handleSettingChange('downloadQuality', e.target.value)}
                className="setting-select"
              >
                <option value="low">Low (96 kbps)</option>
                <option value="normal">Normal (160 kbps)</option>
                <option value="high">High (320 kbps)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Playback Section */}
        <div className="settings-section">
          <h2>Playback</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Autoplay</h3>
                <p>Play similar songs when your music ends</p>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox"
                  checked={settings.autoplay}
                  onChange={(e) => handleSettingChange('autoplay', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Show explicit content</h3>
                <p>Allow playback of explicit content</p>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox"
                  checked={settings.showExplicit}
                  onChange={(e) => handleSettingChange('showExplicit', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Privacy Section */}
        <div className="settings-section">
          <h2>Privacy</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Private session</h3>
                <p>Your listening activity won't be shared</p>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox"
                  checked={settings.privateSession}
                  onChange={(e) => handleSettingChange('privateSession', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="settings-section">
          <h2>Notifications</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Push notifications</h3>
                <p>Get updates about new releases</p>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Language Section */}
        <div className="settings-section">
          <h2>Language</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Display language</h3>
                <p>Choose your preferred language</p>
              </div>
              <select 
                value={settings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
                className="setting-select"
              >
                <option value="english">English</option>
                <option value="telugu">తెలుగు (Telugu)</option>
                <option value="hindi">हिन्दी (Hindi)</option>
                <option value="tamil">தமிழ் (Tamil)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="settings-section danger-zone">
          <h2>Account Actions</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Log out</h3>
                <p>Log out from this device</p>
              </div>
              <button className="btn-danger" onClick={handleLogout}>
                Log Out
              </button>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Delete account</h3>
                <p>Permanently delete your account</p>
              </div>
              <button className="btn-danger" onClick={handleDeleteAccount}>
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
