import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './AllArtists.css';

function AllArtists() {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchArtists();
  }, []);

  const fetchArtists = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Get unique artists with their images
      const uniqueArtists = [...new Set(response.data.map(song => song.artist))].map(artistName => {
        const artistSongs = response.data.filter(s => s.artist === artistName);
        return {
          name: artistName,
          songCount: artistSongs.length,
          artistImage: artistSongs[0]?.artistImage || '',
          coverImage: artistSongs[0]?.coverImage || ''
        };
      });

      setArtists(uniqueArtists);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching artists:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="all-artists-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="all-artists-container">
      <button className="btn-back-artists" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="all-artists-header">
        <h1>Popular Artists</h1>
        <p>{artists.length} Artists</p>
      </div>

      <div className="all-artists-grid">
        {artists.map((artist, index) => (
          <div
            key={index}
            className="artist-card-full"
            onClick={() => navigate(`/artist/${encodeURIComponent(artist.name)}`)}
          >
            <div className="artist-img-circle">
              {(artist.artistImage || artist.coverImage) ? (
                <img
                  src={getImageUrl(artist.artistImage || artist.coverImage)}
                  alt={artist.name}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="artist-img-placeholder">🎤</div>
              )}
              <div className="artist-hover-overlay">
                <span>▶</span>
              </div>
            </div>
            <div className="artist-card-name">{artist.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllArtists;
