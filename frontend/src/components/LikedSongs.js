import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './LikedSongs.css';

function LikedSongs() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLikedSongs();
  }, []);

  const fetchLikedSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/auth/liked-songs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSongs(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching liked songs:', error);
      setLoading(false);
    }
  };

  const handleUnlike = async (songId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/auth/like-song/${songId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Remove from list
      setSongs(songs.filter(song => song._id !== songId));
    } catch (error) {
      console.error('Error unliking song:', error);
    }
  };

  if (loading) {
    return (
      <div className="liked-songs-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="liked-songs-container">
      <button className="btn-back" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="liked-header">
        <div className="liked-icon">❤️</div>
        <div className="liked-info">
          <p className="liked-type">PLAYLIST</p>
          <h1>Liked Songs</h1>
          <p className="liked-count">{songs.length} songs</p>
        </div>
      </div>

      <div className="liked-content">
        {songs.length === 0 ? (
          <div className="empty-liked">
            <div className="empty-icon">💔</div>
            <h2>No liked songs yet</h2>
            <p>Songs you like will appear here</p>
            <button className="btn-browse" onClick={() => navigate('/')}>
              Browse Songs
            </button>
          </div>
        ) : (
          <div className="songs-table">
            <div className="table-header">
              <div className="col-number">#</div>
              <div className="col-title">TITLE</div>
              <div className="col-album">ALBUM</div>
              <div className="col-duration">⏱</div>
              <div className="col-actions"></div>
            </div>
            {songs.map((song, index) => (
              <div 
                key={song._id} 
                className="table-row"
                onClick={() => navigate(`/song/${song._id}`)}
              >
                <div className="col-number">{index + 1}</div>
                <div className="col-title">
                  <div className="song-cover-small">
                    {song.coverImage && (
                      <img src={song.coverImage} alt={song.title} />
                    )}
                  </div>
                  <div>
                    <div className="song-name">{song.title}</div>
                    <div className="song-artist">{song.artist}</div>
                  </div>
                </div>
                <div className="col-album">{song.album || '-'}</div>
                <div className="col-duration">{song.duration}</div>
                <div className="col-actions">
                  <button 
                    className="btn-unlike"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnlike(song._id);
                    }}
                  >
                    ❤️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LikedSongs;
