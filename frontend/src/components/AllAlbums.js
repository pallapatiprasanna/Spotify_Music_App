import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './AllAlbums.css';

function AllAlbums() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAlbums();
  }, []);

  const fetchAlbums = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const uniqueAlbums = [...new Set(response.data.map(song => song.album).filter(Boolean))].map(albumName => {
        const albumSongs = response.data.filter(s => s.album === albumName);
        return {
          name: albumName,
          artist: albumSongs[0]?.artist,
          coverImage: albumSongs[0]?.coverImage,
          songCount: albumSongs.length
        };
      });

      setAlbums(uniqueAlbums);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  };

  if (loading) return <div className="all-albums-container"><div className="loading">Loading...</div></div>;

  return (
    <div className="all-albums-container">
      <button className="btn-back-albums" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="all-albums-header">
        <h1>Popular Albums</h1>
        <p>{albums.length} Albums</p>
      </div>

      <div className="all-albums-grid">
        {albums.map((album, index) => (
          <div
            key={index}
            className="album-card-full"
            onClick={() => navigate(`/album/${encodeURIComponent(album.name)}`)}
          >
            <div className="album-img-box">
              {album.coverImage ? (
                <img
                  src={getImageUrl(album.coverImage)}
                  alt={album.name}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="album-img-placeholder">🎵</div>
              )}
              <div className="album-hover-overlay">
                <span>▶</span>
              </div>
            </div>
            <div className="album-card-name">{album.name}</div>
            <div className="album-card-info">{album.artist} • {album.songCount} songs</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllAlbums;
