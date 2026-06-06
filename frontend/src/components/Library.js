import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './Library.css';

function Library() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('albums');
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
      console.error('Error fetching songs:', error);
      setLoading(false);
    }
  };

  // Get unique albums
  const albums = [...new Set(songs.map(song => song.album).filter(Boolean))].map(albumName => {
    const albumSongs = songs.filter(s => s.album === albumName);
    return {
      name: albumName,
      artist: albumSongs[0]?.artist,
      coverImage: albumSongs[0]?.coverImage,
      songCount: albumSongs.length
    };
  });

  // Get unique artists
  const artists = [...new Set(songs.map(song => song.artist))].map(artistName => {
    const artistSongs = songs.filter(s => s.artist === artistName);
    return {
      name: artistName,
      songCount: artistSongs.length,
      artistImage: artistSongs[0]?.artistImage || '',
      coverImage: artistSongs[0]?.coverImage || ''
    };
  });

  const renderContent = () => {
    if (loading) {
      return <div className="loading">Loading...</div>;
    }

    switch (activeTab) {
      case 'songs':
        return (
          <div className="library-grid">
            {songs.map((song) => (
              <div 
                key={song._id} 
                className="library-card"
                onClick={() => navigate(`/song/${song._id}`)}
              >
                <div className="library-card-image">
                  {song.coverImage && (
                    <img src={song.coverImage} alt={song.title} />
                  )}
                  <div className="play-overlay-lib">
                    <span>▶</span>
                  </div>
                </div>
                <div className="library-card-info">
                  <div className="library-card-title">{song.title}</div>
                  <div className="library-card-subtitle">{song.artist}</div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'albums':
        return (
          <div className="library-grid">
            {albums.length > 0 ? (
              albums.map((album, index) => (
                <div 
                  key={index} 
                  className="library-card"
                  onClick={() => navigate(`/album/${encodeURIComponent(album.name)}`)}
                >
                  <div className="library-card-image">
                    {album.coverImage && (
                      <img src={getImageUrl(album.coverImage)} alt={album.name} />
                    )}
                    <div className="play-overlay-lib">
                      <span>▶</span>
                    </div>
                  </div>
                  <div className="library-card-info">
                    <div className="library-card-title">{album.name}</div>
                    <div className="library-card-subtitle">
                      {album.artist} • {album.songCount} songs
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-library">
                <p>No albums found</p>
              </div>
            )}
          </div>
        );

      case 'artists':
        return (
          <div className="library-grid">
            {artists.map((artist, index) => (
              <div 
                key={index} 
                className="library-card artist-card"
                onClick={() => navigate(`/artist/${encodeURIComponent(artist.name)}`)}
              >
                <div className="library-card-image artist-image">
                  {(artist.artistImage || artist.coverImage) && (
                    <img 
                      src={getImageUrl(artist.artistImage || artist.coverImage)} 
                      alt={artist.name}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                  <div className="play-overlay-lib">
                    <span>▶</span>
                  </div>
                </div>
                <div className="library-card-info">
                  <div className="library-card-title">{artist.name}</div>
                  <div className="library-card-subtitle">
                    {artist.songCount} songs
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'playlists':
        return (
          <div className="library-grid">
            <div 
              className="library-card playlist-card"
              onClick={() => navigate('/liked-songs')}
            >
              <div className="library-card-image playlist-image">
                <div className="liked-songs-cover">
                  <span>❤️</span>
                </div>
              </div>
              <div className="library-card-info">
                <div className="library-card-title">Liked Songs</div>
                <div className="library-card-subtitle">Playlist</div>
              </div>
            </div>
            <div className="empty-library">
              <p>Create your first playlist!</p>
              <button className="btn-create-playlist">+ Create Playlist</button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="library-container">
      <button className="btn-back-lib" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="library-header">
        <h1>Your Library</h1>
        <p>Browse your music collection</p>
      </div>

      <div className="library-tabs">
        <button 
          className={`tab-btn ${activeTab === 'albums' ? 'active' : ''}`}
          onClick={() => setActiveTab('albums')}
        >
          💿 Albums ({albums.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'artists' ? 'active' : ''}`}
          onClick={() => setActiveTab('artists')}
        >
          🎤 Artists ({artists.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'playlists' ? 'active' : ''}`}
          onClick={() => setActiveTab('playlists')}
        >
          📚 Playlists
        </button>
      </div>

      <div className="library-content">
        {renderContent()}
      </div>
    </div>
  );
}

export default Library;
