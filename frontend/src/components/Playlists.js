import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Playlists.css';

function Playlists() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylist, setNewPlaylist] = useState({ name: '', description: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/playlists', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlaylists(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching playlists:', error);
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/playlists', newPlaylist, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewPlaylist({ name: '', description: '' });
      setShowCreateModal(false);
      fetchPlaylists();
    } catch (error) {
      console.error('Error creating playlist:', error);
      alert('Failed to create playlist');
    }
  };

  if (loading) {
    return (
      <div className="playlists-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="playlists-container">
      <button className="btn-back-playlists" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="playlists-header">
        <h1>Your Playlists</h1>
        <button className="btn-create-playlist-main" onClick={() => setShowCreateModal(true)}>
          + Create Playlist
        </button>
      </div>

      <div className="playlists-grid">
        {/* Liked Songs - Special Playlist */}
        <div 
          className="playlist-card liked-songs-card"
          onClick={() => navigate('/liked-songs')}
        >
          <div className="playlist-cover liked-cover">
            <span className="liked-icon">❤️</span>
          </div>
          <div className="playlist-info">
            <div className="playlist-name">Liked Songs</div>
            <div className="playlist-meta">Playlist</div>
          </div>
        </div>

        {/* User Playlists */}
        {playlists.map((playlist) => (
          <div 
            key={playlist._id} 
            className="playlist-card"
            onClick={() => navigate(`/playlist/${playlist._id}`)}
          >
            <div className="playlist-cover">
              {playlist.coverImage ? (
                <img src={playlist.coverImage} alt={playlist.name} />
              ) : (
                <div className="playlist-placeholder">
                  <span>🎵</span>
                  <span className="song-count">{playlist.songs.length}</span>
                </div>
              )}
              <div className="playlist-play-overlay">
                <span>▶</span>
              </div>
            </div>
            <div className="playlist-info">
              <div className="playlist-name">{playlist.name}</div>
              <div className="playlist-meta">
                {playlist.songs.length} {playlist.songs.length === 1 ? 'song' : 'songs'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {playlists.length === 0 && (
        <div className="empty-playlists">
          <div className="empty-icon">📚</div>
          <h2>Create your first playlist</h2>
          <p>It's easy, we'll help you</p>
          <button className="btn-create-first" onClick={() => setShowCreateModal(true)}>
            Create Playlist
          </button>
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="btn-close-modal" onClick={() => setShowCreateModal(false)}>✕</button>
            <h2>Create Playlist</h2>
            <form onSubmit={handleCreatePlaylist}>
              <div className="form-group-modal">
                <label>Playlist Name *</label>
                <input
                  type="text"
                  value={newPlaylist.name}
                  onChange={(e) => setNewPlaylist({ ...newPlaylist, name: e.target.value })}
                  placeholder="My Playlist #1"
                  required
                />
              </div>
              <div className="form-group-modal">
                <label>Description (Optional)</label>
                <textarea
                  value={newPlaylist.description}
                  onChange={(e) => setNewPlaylist({ ...newPlaylist, description: e.target.value })}
                  placeholder="Add an optional description"
                  rows="3"
                />
              </div>
              <button type="submit" className="btn-create-submit">
                Create
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Playlists;
