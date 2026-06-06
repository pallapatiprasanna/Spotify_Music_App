import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './AllSongs.css';

function AllSongs() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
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

  if (loading) return <div className="all-songs-container"><div className="loading">Loading...</div></div>;

  return (
    <div className="all-songs-container">
      <button className="btn-back-songs" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="all-songs-header">
        <h1>Trending Songs</h1>
        <p>{songs.length} Songs</p>
      </div>

      <div className="all-songs-grid">
        {songs.map((song) => (
          <div
            key={song._id}
            className="song-card-full"
            onClick={() => navigate(`/song/${song._id}`)}
          >
            <div className="song-img-box">
              {song.coverImage ? (
                <img
                  src={getImageUrl(song.coverImage)}
                  alt={song.title}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="song-img-placeholder">🎵</div>
              )}
              <div className="song-hover-overlay">
                <span>▶</span>
              </div>
            </div>
            <div className="song-card-title">{song.title}</div>
            <div className="song-card-artist">{song.artist}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllSongs;
