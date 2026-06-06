import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './Artist.css';

function Artist() {
  const { artistName } = useParams();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchArtistSongs();
    checkFollowStatus();
  }, [artistName]);

  const checkFollowStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/auth/followed-artists', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const artistDisplayName = decodeURIComponent(artistName);
      setIsFollowing(response.data.followedArtists.includes(artistDisplayName));
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollow = async () => {
    try {
      setFollowLoading(true);
      const token = localStorage.getItem('token');
      const artistDisplayName = decodeURIComponent(artistName);
      const response = await axios.post('http://localhost:5000/api/auth/follow-artist',
        { artistName: artistDisplayName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsFollowing(response.data.following);
      setFollowLoading(false);
    } catch (error) {
      console.error('Error following artist:', error);
      setFollowLoading(false);
    }
  };

  const fetchArtistSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filter songs by artist
      const artistSongs = response.data.filter(
        song => song.artist.toLowerCase() === decodeURIComponent(artistName).toLowerCase()
      );
      
      setSongs(artistSongs);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching artist songs:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="artist-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const artistDisplayName = decodeURIComponent(artistName);
  const artistImage = songs[0]?.artistImage;
  const coverImage = songs[0]?.coverImage;

  return (
    <div className="artist-container">
      <button className="btn-back-artist" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="artist-hero">
        <div className="artist-image-large">
          {artistImage ? (
            <img src={getImageUrl(artistImage)} alt={artistDisplayName} />
          ) : coverImage ? (
            <img src={getImageUrl(coverImage)} alt={artistDisplayName} />
          ) : (
            <div className="artist-placeholder">🎤</div>
          )}
        </div>
        <div className="artist-info-section">
          <h1 className="artist-name">{artistDisplayName}</h1>
          <p className="artist-stats">
            {songs.length} {songs.length === 1 ? 'song' : 'songs'}
          </p>
        </div>
      </div>

      <div className="artist-content">
        <div className="artist-actions">
          <button 
            className="btn-play-all"
            onClick={() => songs.length > 0 && navigate(`/song/${songs[0]._id}`, { 
              state: { context: 'artist', contextValue: artistDisplayName }
            })}
          >
            ▶
          </button>
          <button className="btn-follow" onClick={handleFollow} disabled={followLoading}>
            {followLoading ? '...' : isFollowing ? 'Following' : 'Follow'}
          </button>
          <button className="btn-more">⋯</button>
        </div>

        <div className="popular-tracks">
          <h2>Popular</h2>
          <div className="tracks-list">
            {songs.map((song, index) => (
              <div 
                key={song._id} 
                className="track-item"
                onClick={() => navigate(`/song/${song._id}`, { 
                  state: { context: 'artist', contextValue: artistDisplayName }
                })}
              >
                <div className="track-number">{index + 1}</div>
                <div className="track-cover">
                  {song.coverImage && (
                    <img src={getImageUrl(song.coverImage)} alt={song.title} />
                  )}
                </div>
                <div className="track-info">
                  <div className="track-title">{song.title}</div>
                  <div className="track-artist">{song.artist}</div>
                </div>
                <div className="track-album">{song.album || '-'}</div>
                <div className="track-duration">{song.duration}</div>
              </div>
            ))}
          </div>
        </div>

        {songs.length === 0 && (
          <div className="no-songs">
            <p>No songs found for this artist</p>
            <button className="btn-browse" onClick={() => navigate('/')}>
              Browse All Songs
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Artist;
