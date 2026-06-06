import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './Album.css';

function Album() {
  const { albumName } = useParams();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAlbumSongs();
  }, [albumName]);

  const fetchAlbumSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filter songs by album
      const albumSongs = response.data.filter(
        song => song.album && song.album.toLowerCase() === decodeURIComponent(albumName).toLowerCase()
      );
      
      setSongs(albumSongs);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching album songs:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="album-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const albumDisplayName = decodeURIComponent(albumName);
  const coverImage = songs[0]?.coverImage;
  const artist = songs[0]?.artist;

  return (
    <div className="album-container">
      <button className="btn-back-album" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="album-hero">
        <div className="album-cover-large">
          {coverImage ? (
            <img src={getImageUrl(coverImage)} alt={albumDisplayName} />
          ) : (
            <div className="album-placeholder">🎬</div>
          )}
        </div>
        <div className="album-info-section">
          <h1 className="album-title">{albumDisplayName}</h1>
          <div className="album-meta">
            {artist && <span className="album-artist">{artist}</span>}
            <span className="dot">•</span>
            <span>{songs.length} {songs.length === 1 ? 'song' : 'songs'}</span>
          </div>
        </div>
      </div>

      <div className="album-content">
        <div className="album-actions">
          <button 
            className="btn-play-album"
            onClick={() => songs.length > 0 && navigate(`/song/${songs[0]._id}`, { 
              state: { context: 'album', contextValue: albumDisplayName }
            })}
          >
            ▶ Play
          </button>
          <button className="btn-more-album">⋯</button>
        </div>

        <div className="album-tracks">
          <div className="tracks-header">
            <div className="track-col-num">#</div>
            <div className="track-col-title">TITLE</div>
            <div className="track-col-artist">ARTIST</div>
            <div className="track-col-duration">⏱</div>
          </div>
          
          {songs.map((song, index) => (
            <div 
              key={song._id} 
              className="album-track-item"
              onClick={() => navigate(`/song/${song._id}`, { 
                state: { context: 'album', contextValue: albumDisplayName }
              })}
            >
              <div className="track-col-num">{index + 1}</div>
              <div className="track-col-title">
                <div className="track-title-text">{song.title}</div>
              </div>
              <div className="track-col-artist">{song.artist}</div>
              <div className="track-col-duration">{song.duration}</div>
            </div>
          ))}
        </div>

        {songs.length === 0 && (
          <div className="no-songs-album">
            <p>No songs found in this album</p>
            <button className="btn-browse-album" onClick={() => navigate('/')}>
              Browse All Songs
            </button>
          </div>
        )}

        <div className="album-info-footer">
          <p className="album-date">Released: {new Date(songs[0]?.createdAt).getFullYear()}</p>
          <p className="album-copyright">℗ {new Date().getFullYear()} Spotify Clone</p>
        </div>
      </div>
    </div>
  );
}

export default Album;
