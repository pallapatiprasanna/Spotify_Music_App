import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AddSong.css';

function AddSong() {
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: '',
    duration: '',
    lyrics: '',
    section: 'both',
    mood: 'none'
  });
  const [coverImage, setCoverImage] = useState(null);
  const [artistImage, setArtistImage] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [artistPreview, setArtistPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleArtistImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setArtistImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setArtistPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setUploading(true);

    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('You must be logged in to add songs');
        setUploading(false);
        return;
      }

      const data = new FormData();
      data.append('title', formData.title);
      data.append('artist', formData.artist);
      data.append('album', formData.album);
      data.append('duration', formData.duration);
      data.append('lyrics', formData.lyrics);
      data.append('section', formData.section);
      data.append('mood', formData.mood);
      if (coverImage) {
        data.append('coverImage', coverImage);
      }
      if (artistImage) {
        data.append('artistImage', artistImage);
      }
      if (audioFile) {
        data.append('audioFile', audioFile);
      }

      const response = await axios.post('/api/songs', data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log('Song added successfully:', response.data);
      
      // Show message if song was updated instead of created
      if (response.data.message) {
        alert('✅ ' + response.data.message);
      }
      
      navigate('/');
    } catch (err) {
      console.error('Error adding song:', err);
      const errorMsg = err.response?.data?.message || 'Failed to add song';
      setError(errorMsg);
      if (err.response?.status === 403) {
        alert('Access denied. Admin privileges required.');
        navigate('/');
      } else if (err.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.clear();
        navigate('/login');
      } else {
        console.error('Full error:', err.response || err);
      }
      setUploading(false);
    }
  };

  return (
    <div className="add-song-container">
      <div className="add-song-header">
        <button className="btn-back" onClick={() => navigate('/')}>
          ← Back
        </button>
        <h1>Add New Song</h1>
      </div>

      <div className="add-song-content">
        <form onSubmit={handleSubmit} className="song-form">
          <div className="form-row">
            <div className="image-upload-section">
              <div className="image-preview">
                {preview ? (
                  <img src={preview} alt="Cover preview" />
                ) : (
                  <div className="placeholder">
                    <span>🎵</span>
                    <p>Upload Cover</p>
                  </div>
                )}
              </div>
              <label htmlFor="cover-upload" className="btn-upload">
                Choose Song Cover
              </label>
              <input
                id="cover-upload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              
              <div className="image-preview" style={{ marginTop: '20px' }}>
                {artistPreview ? (
                  <img src={artistPreview} alt="Artist preview" style={{ borderRadius: '50%' }} />
                ) : (
                  <div className="placeholder">
                    <span>👤</span>
                    <p>Upload Artist Photo</p>
                  </div>
                )}
              </div>
              <label htmlFor="artist-upload" className="btn-upload">
                Choose Artist Photo
              </label>
              <input
                id="artist-upload"
                type="file"
                accept="image/*"
                onChange={handleArtistImageChange}
                style={{ display: 'none' }}
              />
            </div>

            <div className="form-fields">
              <div className="form-group">
                <label htmlFor="title">Song Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Enter song title"
                />
              </div>

              <div className="form-group">
                <label htmlFor="artist">Artist *</label>
                <input
                  type="text"
                  id="artist"
                  name="artist"
                  value={formData.artist}
                  onChange={handleChange}
                  required
                  placeholder="Enter artist name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="album">Album</label>
                <input
                  type="text"
                  id="album"
                  name="album"
                  value={formData.album}
                  onChange={handleChange}
                  placeholder="Enter album name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="duration">Duration</label>
                <input
                  type="text"
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g., 3:45"
                />
              </div>

              <div className="form-group">
                <label htmlFor="section">Add to Section *</label>
                <select
                  id="section"
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: '#2a2a2a',
                    border: '1px solid #404040',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="both">Both (Popular + Trending)</option>
                  <option value="popular">Popular Songs only</option>
                  <option value="trending">Trending Songs only</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="mood">Mood 🎭</label>
                <select
                  id="mood"
                  name="mood"
                  value={formData.mood}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: '#2a2a2a',
                    border: '1px solid #404040',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="none">No Mood</option>
                  <option value="happy">😊 Happy</option>
                  <option value="chill">😌 Chill</option>
                  <option value="workout">💪 Workout</option>
                  <option value="focus">🎯 Focus</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="lyrics">Lyrics (Optional)</label>
                <textarea
                  id="lyrics"
                  name="lyrics"
                  value={formData.lyrics}
                  onChange={handleChange}
                  placeholder="Enter song lyrics here..."
                  rows="6"
                  style={{ resize: 'vertical', fontFamily: 'inherit', padding: '10px' }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="audio-upload">Audio File (MP3)</label>
                <input
                  id="audio-upload"
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioChange}
                />
                {audioFile && <p className="file-name">📁 {audioFile.name}</p>}
              </div>

              <button type="submit" className="btn-submit" disabled={uploading}>
                {uploading ? 'Adding...' : 'Add Song'}
              </button>

              {error && <div className="error-message">{error}</div>}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddSong;
