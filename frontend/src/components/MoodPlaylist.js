import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './MoodPlaylist.css';

const MOOD_CONFIG = {
  happy:   { label: 'Happy',   emoji: '😊', bg: 'linear-gradient(135deg, #FFD700, #FFA500)' },
  chill:   { label: 'Chill',   emoji: '😌', bg: 'linear-gradient(135deg, #1db954, #17a349)' },
  workout: { label: 'Workout', emoji: '💪', bg: 'linear-gradient(135deg, #FF4500, #FF6347)' },
  focus:   { label: 'Focus',   emoji: '🎯', bg: 'linear-gradient(135deg, #6C63FF, #4834d4)' },
};

function MoodPlaylist() {
  const { mood } = useParams();
  const navigate = useNavigate();
  const [songs, setSongs] = useState([]);
  const [allSongs, setAllSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [adding, setAdding] = useState(null);

  const config = MOOD_CONFIG[mood] || { label: mood, emoji: '🎵', bg: 'linear-gradient(135deg, #333, #111)' };

  useEffect(() => {
    fetchSongs();
  }, [mood]);

  const fetchSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const filtered = response.data.filter(s => s.mood === mood);
      const others = response.data.filter(s => s.mood !== mood);
      setSongs(filtered);
      setAllSongs(others);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching songs:', error);
      setLoading(false);
    }
  };

  const handleAddToMood = async (songId) => {
    try {
      setAdding(songId);
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/songs/${songId}`,
        { mood },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchSongs();
      setAdding(null);
    } catch (error) {
      console.error('Error adding to mood:', error);
      setAdding(null);
    }
  };

  const handleRemoveFromMood = async (songId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/songs/${songId}`,
        { mood: 'none' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchSongs();
    } catch (error) {
      console.error('Error removing from mood:', error);
    }
  };

  return (
    <div className="mood-playlist-container">
      {/* Hero */}
      <div className="mood-hero" style={{ background: config.bg }}>
        <button className="btn-back-mood" onClick={() => navigate('/')}>← Back</button>
        <div className="mood-hero-content">
          <div className="mood-hero-emoji">{config.emoji}</div>
          <div>
            <p className="mood-type-label">MOOD PLAYLIST</p>
            <h1 className="mood-hero-title">{config.label}</h1>
            <p className="mood-hero-count">{songs.length} {songs.length === 1 ? 'song' : 'songs'}</p>
          </div>
        </div>
      </div>

      <div className="mood-songs-section">
        {loading ? (
          <div className="mood-loading">Loading...</div>
        ) : (
          <>
            {/* Songs in this mood */}
            {songs.length > 0 && (
              <div className="mood-tracks">
                <div className="mood-tracks-header">
                  <span className="col-num">#</span>
                  <span className="col-title">TITLE</span>
                  <span className="col-artist">ARTIST</span>
                  <span className="col-album">ALBUM</span>
                  <span className="col-dur">⏱</span>
                  <span></span>
                </div>
                {songs.map((song, index) => (
                  <div key={song._id} className="mood-track-row" onClick={() => navigate(`/song/${song._id}`)}>
                    <span className="col-num">{index + 1}</span>
                    <span className="col-title">
                      <div className="mood-track-cover">
                        {song.coverImage && (
                          <img src={getImageUrl(song.coverImage)} alt={song.title}
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        )}
                      </div>
                      {song.title}
                    </span>
                    <span className="col-artist">{song.artist}</span>
                    <span className="col-album">{song.album || '—'}</span>
                    <span className="col-dur">{song.duration || '—'}</span>
                    <span>
                      <button
                        className="btn-remove-mood"
                        onClick={(e) => { e.stopPropagation(); handleRemoveFromMood(song._id); }}
                        title="Remove from mood"
                      >✕</button>
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Add songs button */}
            <div className="mood-add-section">
              <button
                className="btn-add-to-mood"
                onClick={() => setShowAddPanel(!showAddPanel)}
              >
                {showAddPanel ? '✕ Close' : `➕ Add songs to ${config.label}`}
              </button>
            </div>

            {/* Add songs panel */}
            {showAddPanel && (
              <div className="mood-add-panel">
                <h3>Select songs to add to {config.emoji} {config.label}</h3>
                {allSongs.length === 0 ? (
                  <p style={{ color: '#b3b3b3' }}>All songs are already in this mood playlist</p>
                ) : (
                  <div className="mood-add-list">
                    {allSongs.map(song => (
                      <div key={song._id} className="mood-add-item">
                        <div className="mood-add-cover">
                          {song.coverImage && (
                            <img src={getImageUrl(song.coverImage)} alt={song.title}
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          )}
                        </div>
                        <div className="mood-add-info">
                          <div className="mood-add-title">{song.title}</div>
                          <div className="mood-add-artist">{song.artist}</div>
                        </div>
                        <button
                          className="btn-add-song-mood"
                          onClick={() => handleAddToMood(song._id)}
                          disabled={adding === song._id}
                        >
                          {adding === song._id ? '...' : '+ Add'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {songs.length === 0 && !showAddPanel && (
              <div className="mood-empty">
                <div className="mood-empty-emoji">{config.emoji}</div>
                <h2>No {config.label} songs yet</h2>
                <p>Click "Add songs" above to get started</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MoodPlaylist;
