import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './PlaylistView.css';

function PlaylistView() {
  const { id } = useParams();
  const [playlist, setPlaylist] = useState(null);
  const [allSongs, setAllSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddSong, setShowAddSong] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlaylist();
    fetchAllSongs();
  }, [id]);

  useEffect(() => {
    // Close menu when clicking outside
    const handleClickOutside = (event) => {
      if (showMoreMenu && !event.target.closest('.more-menu-container')) {
        setShowMoreMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMoreMenu]);

  const fetchPlaylist = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/playlists/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlaylist(response.data);
      setEditForm({ name: response.data.name, description: response.data.description });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching playlist:', error);
      setLoading(false);
    }
  };

  const fetchAllSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllSongs(response.data);
    } catch (error) {
      console.error('Error fetching songs:', error);
    }
  };

  const handleAddSong = async (songId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/playlists/${id}/songs`, 
        { songId },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      fetchPlaylist();
      setShowAddSong(false);
    } catch (error) {
      console.error('Error adding song:', error);
      alert(error.response?.data?.message || 'Failed to add song');
    }
  };

  const handleRemoveSong = async (songId) => {
    if (!window.confirm('Remove this song from playlist?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/playlists/${id}/songs/${songId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPlaylist();
    } catch (error) {
      console.error('Error removing song:', error);
    }
  };

  const handleUpdatePlaylist = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/playlists/${id}`, editForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPlaylist();
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating playlist:', error);
      alert('Failed to update playlist');
    }
  };

  const handleDeletePlaylist = async () => {
    if (!window.confirm('Delete this playlist? This cannot be undone.')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/playlists/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/playlists');
    } catch (error) {
      console.error('Error deleting playlist:', error);
      alert('Failed to delete playlist');
    }
  };

  const calculateTotalDuration = () => {
    if (playlist.songs.length === 0) return '0:00';
    
    let totalSeconds = 0;
    playlist.songs.forEach(song => {
      const [min, sec] = song.duration.split(':').map(Number);
      totalSeconds += (min * 60) + sec;
    });
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="playlist-view-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="playlist-view-container">
        <div className="error">Playlist not found</div>
      </div>
    );
  }

  const availableSongs = allSongs.filter(song => 
    !playlist.songs.some(ps => ps._id === song._id)
  );

  return (
    <div className="playlist-view-container">
      <button className="btn-back-playlist" onClick={() => navigate('/playlists')}>
        ← Back to Playlists
      </button>

      <div className="playlist-hero">
        <div className="playlist-cover-large">
          {playlist.coverImage ? (
            <img src={playlist.coverImage} alt={playlist.name} />
          ) : (
            <div className="playlist-cover-placeholder">
              <span>🎵</span>
              <span className="song-count-large">{playlist.songs.length}</span>
            </div>
          )}
        </div>
        <div className="playlist-info-large">
          <p className="playlist-type-label">PLAYLIST</p>
          <h1 className="playlist-title-large">{playlist.name}</h1>
          {playlist.description && (
            <p className="playlist-description">{playlist.description}</p>
          )}
          <div className="playlist-stats">
            <span>{playlist.songs.length} {playlist.songs.length === 1 ? 'song' : 'songs'}</span>
          </div>
        </div>
      </div>

      <div className="playlist-actions-bar">
        <button 
          className="btn-play-playlist"
          onClick={() => playlist.songs.length > 0 && navigate(`/song/${playlist.songs[0]._id}`)}
          disabled={playlist.songs.length === 0}
        >
          ▶ Play
        </button>
        <button className="btn-action-playlist" onClick={() => setShowAddSong(true)}>
          ➕ Add Songs
        </button>
        <button className="btn-action-playlist" onClick={() => setShowEditModal(true)}>
          ✏️ Edit
        </button>
        <div className="more-menu-container">
          <button 
            className="btn-more-menu" 
            onClick={(e) => {
              e.stopPropagation();
              console.log('Three dots clicked, current state:', showMoreMenu);
              setShowMoreMenu(!showMoreMenu);
            }}
          >
            ⋯
          </button>
          {showMoreMenu && (
            <div className="more-menu-dropdown" onClick={(e) => e.stopPropagation()}>
              <button 
                className="menu-item"
                onClick={() => {
                  const url = window.location.href;
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(url)
                      .then(() => alert('Playlist link copied to clipboard!'))
                      .catch(() => {
                        // fallback for localhost
                        const el = document.createElement('textarea');
                        el.value = url;
                        document.body.appendChild(el);
                        el.select();
                        document.execCommand('copy');
                        document.body.removeChild(el);
                        alert('Playlist link copied to clipboard!');
                      });
                  } else {
                    const el = document.createElement('textarea');
                    el.value = url;
                    document.body.appendChild(el);
                    el.select();
                    document.execCommand('copy');
                    document.body.removeChild(el);
                    alert('Playlist link copied to clipboard!');
                  }
                  setShowMoreMenu(false);
                }}
              >
                🔗 Copy Playlist Link
              </button>
              <button 
                className="menu-item"
                onClick={() => {
                  setShowMoreMenu(false);
                  setShowEditModal(true);
                }}
              >
                ✏️ Edit Details
              </button>
              <button 
                className="menu-item"
                onClick={() => {
                  const text = `${playlist.name}\n${playlist.description || ''}\n\nSongs:\n${playlist.songs.map((s, i) => `${i + 1}. ${s.title} - ${s.artist}`).join('\n')}`;
                  const copyText = (t) => {
                    const el = document.createElement('textarea');
                    el.value = t;
                    document.body.appendChild(el);
                    el.select();
                    document.execCommand('copy');
                    document.body.removeChild(el);
                  };
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text)
                      .then(() => alert('Playlist details copied!'))
                      .catch(() => { copyText(text); alert('Playlist details copied!'); });
                  } else {
                    copyText(text);
                    alert('Playlist details copied!');
                  }
                  setShowMoreMenu(false);
                }}
              >
                📋 Copy Playlist Details
              </button>
              <button 
                className="menu-item"
                onClick={() => {
                  setShowMoreMenu(false);
                  if (playlist.songs.length === 0) {
                    alert('Add some songs first!');
                    return;
                  }
                  const randomIndex = Math.floor(Math.random() * playlist.songs.length);
                  navigate(`/song/${playlist.songs[randomIndex]._id}`);
                }}
              >
                🎲 Play Random Song
              </button>
              <button 
                className="menu-item"
                onClick={() => {
                  setShowMoreMenu(false);
                  alert(`Total Songs: ${playlist.songs.length}\nTotal Duration: ${calculateTotalDuration()}\nCreated: ${new Date(playlist.createdAt).toLocaleDateString()}`);
                }}
              >
                📊 Playlist Stats
              </button>
              <button 
                className="menu-item danger"
                onClick={() => {
                  setShowMoreMenu(false);
                  handleDeletePlaylist();
                }}
              >
                🗑️ Delete Playlist
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="playlist-content">
        {playlist.songs.length > 0 ? (
          <div className="playlist-tracks-table">
            <div className="tracks-table-header">
              <div className="col-num">#</div>
              <div className="col-title">TITLE</div>
              <div className="col-artist">ARTIST</div>
              <div className="col-album">ALBUM</div>
              <div className="col-duration">⏱</div>
              <div className="col-actions"></div>
            </div>
            {playlist.songs.map((song, index) => (
              <div 
                key={song._id} 
                className="track-row"
                onClick={() => navigate(`/song/${song._id}`)}
              >
                <div className="col-num">{index + 1}</div>
                <div className="col-title">
                  <div className="track-cover-small">
                    {song.coverImage && <img src={song.coverImage} alt={song.title} />}
                  </div>
                  <span>{song.title}</span>
                </div>
                <div className="col-artist">{song.artist}</div>
                <div className="col-album">{song.album || '-'}</div>
                <div className="col-duration">{song.duration}</div>
                <div className="col-actions">
                  <button 
                    className="btn-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveSong(song._id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-playlist">
            <div className="empty-icon">🎵</div>
            <h2>Your playlist is empty</h2>
            <p>Add some songs to get started</p>
            <button className="btn-add-first" onClick={() => setShowAddSong(true)}>
              Add Songs
            </button>
          </div>
        )}
      </div>

      {/* Add Song Modal */}
      {showAddSong && (
        <div className="modal-overlay" onClick={() => setShowAddSong(false)}>
          <div className="modal-content-large" onClick={(e) => e.stopPropagation()}>
            <button className="btn-close-modal" onClick={() => setShowAddSong(false)}>✕</button>
            <h2>Add Songs to Playlist</h2>
            <div className="songs-list-modal">
              {availableSongs.length > 0 ? (
                availableSongs.map(song => (
                  <div key={song._id} className="song-item-modal">
                    <div className="song-info-modal">
                      <div className="song-cover-modal">
                        {song.coverImage && <img src={song.coverImage} alt={song.title} />}
                      </div>
                      <div>
                        <div className="song-title-modal">{song.title}</div>
                        <div className="song-artist-modal">{song.artist}</div>
                      </div>
                    </div>
                    <button 
                      className="btn-add-song-modal"
                      onClick={() => handleAddSong(song._id)}
                    >
                      Add
                    </button>
                  </div>
                ))
              ) : (
                <p className="no-songs-available">All songs are already in this playlist</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Playlist Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="btn-close-modal" onClick={() => setShowEditModal(false)}>✕</button>
            <h2>Edit Playlist</h2>
            <form onSubmit={handleUpdatePlaylist}>
              <div className="form-group-modal">
                <label>Playlist Name *</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group-modal">
                <label>Description</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows="3"
                />
              </div>
              <button type="submit" className="btn-save-modal">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PlaylistView;
