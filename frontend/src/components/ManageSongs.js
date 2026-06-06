import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './ManageSongs.css';

function ManageSongs() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSong, setEditingSong] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [artistImage, setArtistImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [artistPreview, setArtistPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const userRole = localStorage.getItem('role');

  useEffect(() => {
    if (userRole !== 'admin') {
      navigate('/');
      return;
    }
    fetchSongs();
  }, []);

  const fetchSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSongs(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  };

  const handleEdit = (song) => {
    setEditingSong({ ...song });
    setCoverImage(null);
    setArtistImage(null);
    setCoverPreview(getImageUrl(song.coverImage) || '');
    setArtistPreview(getImageUrl(song.artistImage) || '');
    setMessage('');
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setCoverPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleArtistChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setArtistImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setArtistPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      data.append('title', editingSong.title);
      data.append('artist', editingSong.artist);
      data.append('album', editingSong.album || '');
      data.append('duration', editingSong.duration || '');
      if (coverImage) data.append('coverImage', coverImage);
      if (artistImage) data.append('artistImage', artistImage);

      const response = await axios.put(`http://localhost:5000/api/songs/${editingSong._id}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage('✅ Song updated successfully!');
      setSaving(false);
      fetchSongs();
      setTimeout(() => {
        setEditingSong(null);
        setMessage('');
      }, 2000);
    } catch (error) {
      setMessage('❌ Failed to update: ' + (error.response?.data?.message || error.message));
      setSaving(false);
    }
  };

  const handleDelete = async (songId, songTitle) => {
    if (!window.confirm(`Delete "${songTitle}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/songs/${songId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSongs(songs.filter(s => s._id !== songId));
    } catch (error) {
      alert('Failed to delete song');
    }
  };

  if (loading) return <div className="manage-songs-container"><div className="loading">Loading...</div></div>;

  return (
    <div className="manage-songs-container">
      <div className="manage-header">
        <button className="btn-back-manage" onClick={() => navigate('/')}>
          ← Back to Home
        </button>
        <h1>🎵 Manage Songs</h1>
        <button className="btn-add-new" onClick={() => navigate('/add-song')}>
          ➕ Add New Song
        </button>
      </div>

      {/* Edit Modal */}
      {editingSong && (
        <div className="edit-modal-overlay" onClick={() => setEditingSong(null)}>
          <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Song</h2>
            <button className="btn-close-edit" onClick={() => setEditingSong(null)}>✕</button>

            <div className="edit-images-row">
              {/* Cover Image */}
              <div className="edit-image-section">
                <p>Song Cover</p>
                <div className="edit-img-preview">
                  {coverPreview && <img src={coverPreview} alt="Cover" />}
                </div>
                <label className="btn-upload-img">
                  📷 Change Cover
                  <input type="file" accept="image/*" onChange={handleCoverChange} style={{ display: 'none' }} />
                </label>
              </div>

              {/* Artist Image */}
              <div className="edit-image-section">
                <p>Artist Photo</p>
                <div className="edit-img-preview circle">
                  {artistPreview && <img src={artistPreview} alt="Artist" />}
                </div>
                <label className="btn-upload-img">
                  👤 Change Artist Photo
                  <input type="file" accept="image/*" onChange={handleArtistChange} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            <div className="edit-fields">
              <div className="edit-field">
                <label>Song Title</label>
                <input
                  type="text"
                  value={editingSong.title}
                  onChange={(e) => setEditingSong({ ...editingSong, title: e.target.value })}
                />
              </div>
              <div className="edit-field">
                <label>Artist</label>
                <input
                  type="text"
                  value={editingSong.artist}
                  onChange={(e) => setEditingSong({ ...editingSong, artist: e.target.value })}
                />
              </div>
              <div className="edit-field">
                <label>Album</label>
                <input
                  type="text"
                  value={editingSong.album || ''}
                  onChange={(e) => setEditingSong({ ...editingSong, album: e.target.value })}
                />
              </div>
              <div className="edit-field">
                <label>Duration</label>
                <input
                  type="text"
                  value={editingSong.duration || ''}
                  onChange={(e) => setEditingSong({ ...editingSong, duration: e.target.value })}
                />
              </div>
            </div>

            {message && <div className="edit-message">{message}</div>}

            <div className="edit-actions">
              <button className="btn-cancel-edit" onClick={() => setEditingSong(null)}>Cancel</button>
              <button className="btn-save-edit" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Songs List */}
      <div className="songs-manage-grid">
        {songs.map((song) => (
          <div key={song._id} className="song-manage-card">
            <div className="song-manage-cover">
              {song.coverImage ? (
                <img src={getImageUrl(song.coverImage)} alt={song.title} onError={(e) => { e.target.style.display = 'none'; }} />
              ) : (
                <div className="no-cover">🎵</div>
              )}
            </div>
            <div className="song-manage-info">
              <div className="song-manage-title">{song.title}</div>
              <div className="song-manage-artist">{song.artist}</div>
              <div className="song-manage-album">{song.album}</div>
              <div className="song-manage-audio">
                {song.audioUrl ? '🎵 Audio ✅' : '🎵 No Audio ❌'}
              </div>
            </div>
            <div className="song-manage-actions">
              <button className="btn-edit-song" onClick={() => handleEdit(song)}>✏️ Edit</button>
              <button className="btn-delete-song" onClick={() => handleDelete(song._id, song.title)}>🗑️ Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManageSongs;
