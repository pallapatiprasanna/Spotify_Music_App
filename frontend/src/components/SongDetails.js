import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAudio } from '../context/AudioContext';
import { getImageUrl } from '../utils/imageHelper';
import './SongDetails.css';

function SongDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [song, setSong] = useState(null);
  const [allSongs, setAllSongs] = useState([]);
  const [contextSongs, setContextSongs] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [showMoodMenu, setShowMoodMenu] = useState(false);
  const [currentMood, setCurrentMood] = useState('none');
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const moodMenuRef = useRef(null);

  // User role & subscription
  const userRole = localStorage.getItem('role');
  const isAdmin = userRole === 'admin';
  const subscription = localStorage.getItem('subscription') || 'free';
  const canDownload = isAdmin || subscription === 'premium';
  const canUseAllFeatures = isAdmin || subscription === 'premium';

  const MOODS = [
    { key: 'none',    label: 'No Mood',  emoji: '🎵' },
    { key: 'happy',   label: 'Happy',    emoji: '😊' },
    { key: 'chill',   label: 'Chill',    emoji: '😌' },
    { key: 'workout', label: 'Workout',  emoji: '💪' },
    { key: 'focus',   label: 'Focus',    emoji: '🎯' },
  ];

  // Use global audio context
  const { 
    currentSong, isPlaying, currentTime, duration,
    playSong, togglePlayPause, playNext, playPrevious,
    seek, formatTime, setQueue
  } = useAudio();

  useEffect(() => {
    fetchSong();
    fetchAllSongs();
  }, [id]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moodMenuRef.current && !moodMenuRef.current.contains(e.target)) {
        setShowMoodMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchAllSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/songs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllSongs(response.data);
      
      // Filter songs based on context from location state
      const context = location.state?.context;
      const contextValue = location.state?.contextValue;
      
      let filtered = response.data;
      if (context === 'artist' && contextValue) {
        filtered = response.data.filter(s => s.artist === contextValue);
      } else if (context === 'album' && contextValue) {
        filtered = response.data.filter(s => s.album === contextValue);
      }
      
      setContextSongs(filtered);
      setQueue(filtered);
    } catch (error) {
      console.error('Error fetching all songs:', error);
    }
  };

  const fetchSong = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/songs/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSong(response.data);
      setCurrentMood(response.data.mood || 'none');
      
      // Check if song is liked - don't navigate away if this fails
      try {
        const likedResponse = await axios.get(`http://localhost:5000/api/auth/is-liked/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setIsLiked(likedResponse.data.liked);
      } catch (likeError) {
        console.log('Could not fetch like status:', likeError.message);
        setIsLiked(false);
      }
    } catch (error) {
      console.error('Error fetching song:', error);
      // Only navigate away if song itself not found
      if (error.response?.status === 404) {
        navigate('/');
      }
    }
  };

  const addToRecentlyPlayed = (songData) => {
    let recent = [];
    const saved = localStorage.getItem('recentlyPlayed');
    if (saved) {
      recent = JSON.parse(saved);
    }
    recent = recent.filter(s => s._id !== songData._id);
    recent.unshift(songData);
    recent = recent.slice(0, 6);
    localStorage.setItem('recentlyPlayed', JSON.stringify(recent));
  };

  const handlePlayPause = () => {
    if (!song?.audioUrl) {
      alert('No audio file available for this song');
      return;
    }
    if (currentSong?._id === song._id) {
      togglePlayPause();
    } else {
      playSong(song, allSongs);
      addToRecentlyPlayed(song);
    }
  };

  const handleLike = async () => {
    try {
      const token = localStorage.getItem('token');
      setIsLiked(!isLiked);
      const response = await axios.post(`http://localhost:5000/api/auth/like-song/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsLiked(response.data.liked);
    } catch (error) {
      console.error('Error liking song:', error.response?.data || error.message);
      setIsLiked(isLiked);
    }
  };

  const handleMoodChange = async (moodKey) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/songs/${id}`, 
        { mood: moodKey },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentMood(moodKey);
      setShowMoodMenu(false);
      if (moodKey !== 'none') {
        const mood = MOODS.find(m => m.key === moodKey);
        alert(`${mood.emoji} Song added to ${mood.label} playlist!`);
      }
    } catch (error) {
      console.error('Error updating mood:', error);
      alert('Failed to update mood');
    }
  };

  const handlePrevious = () => {
    playPrevious();
  };

  const handleNext = () => {
    playNext();
  };

  if (!song) {
    return (
      <div className="song-details-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="song-details-container">
      <button className="btn-back-detail" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      <div className="song-hero">
        <div className="song-cover-large">
          {song.coverImage ? (
            <img src={getImageUrl(song.coverImage)} alt={song.title} />
          ) : (
            <div className="cover-placeholder">🎵</div>
          )}
        </div>
        
        <div className="song-info-large">
          <h1 className="song-title-large">{song.title}</h1>
          <div className="song-meta">
            {/* Artist images */}
            <div className="song-artist-images">
              {song.artistImage && (
                <img
                  src={getImageUrl(song.artistImage)}
                  alt={song.artist}
                  className="song-artist-thumb"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              {song.artistImage2 && (
                <img
                  src={getImageUrl(song.artistImage2)}
                  alt={song.artist}
                  className="song-artist-thumb"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
            </div>
            <span className="song-artist-large">{song.artist}</span>
            {song.album && (
              <>
                <span className="dot">•</span>
                <span>{song.album}</span>
              </>
            )}
            <span className="dot">•</span>
            <span>{song.duration}</span>
          </div>
        </div>
      </div>

      <div className="song-controls-section">
        <div 
          className="like-emoji-container"
          onMouseEnter={() => setShowEmojiBar(true)}
          onMouseLeave={() => setShowEmojiBar(false)}
        >
          <button 
            className="btn-action"
            onClick={handleLike}
            style={{ color: isLiked ? '#1db954' : 'white' }}
          >
            {isLiked ? '❤️' : '🤍'}
          </button>
          {showEmojiBar && (
            <div className="emoji-hover-bar">
              {MOODS.filter(m => m.key !== 'none').map(mood => (
                <button
                  key={mood.key}
                  className={`emoji-bar-btn ${currentMood === mood.key ? 'emoji-active' : ''}`}
                  onClick={() => handleMoodChange(mood.key)}
                  title={mood.label}
                >
                  {mood.emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Download - Premium/Admin only */}
        {canDownload && (
          <button 
            className="btn-action btn-download"
            onClick={() => {
              if (!song.audioUrl) {
                alert('No audio file available to download');
                return;
              }
              const link = document.createElement('a');
              link.href = `http://localhost:5000${song.audioUrl}`;
              link.download = `${song.title} - ${song.artist}.mp3`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            title="Download song"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 4v-2h14v2H5z"/>
            </svg>
          </button>
        )}

        {/* Upgrade button for free users */}
        {!canDownload && !isAdmin && (
          <button
            className="btn-action btn-upgrade-hint"
            onClick={() => navigate('/premium')}
            title="Upgrade to Premium to download"
          >
            ⭐
          </button>
        )}
        {/* Three dots → Mood picker */}
        <div className="mood-dots-container" ref={moodMenuRef}>
          <button
            className="btn-action"
            onClick={() => setShowMoodMenu(!showMoodMenu)}
            title="Add to mood playlist"
          >
            ⋯
          </button>
          {showMoodMenu && (
            <div className="mood-emoji-pill">
              {MOODS.filter(m => m.key !== 'none').map(mood => (
                <button
                  key={mood.key}
                  className={`mood-pill-btn ${currentMood === mood.key ? 'mood-pill-active' : ''}`}
                  onClick={() => handleMoodChange(mood.key)}
                  title={mood.label}
                >
                  {mood.emoji}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="playback-section">
        <div className="playback-controls-full">
          <div className="player-buttons">
            <button 
              className="control-btn" 
              onClick={handlePrevious}
              disabled={allSongs.findIndex(s => s._id === id) === 0}
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                <path d="M3.3 1a.7.7 0 0 1 .7.7v5.15l9.95-5.744a.7.7 0 0 1 1.05.606v12.575a.7.7 0 0 1-1.05.607L4 9.149V13.3a.7.7 0 0 1-.7.7H1.7a.7.7 0 0 1-.7-.7V1.7a.7.7 0 0 1 .7-.7h1.6z"/>
              </svg>
            </button>
            <button 
              className="control-btn play-btn-large" 
              onClick={handlePlayPause}
            >
              {(currentSong?._id === song._id && isPlaying) ? (
                <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M2.7 1a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7H2.7zm8 0a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-2.6z"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/>
                </svg>
              )}
            </button>
            <button 
              className="control-btn" 
              onClick={handleNext}
              disabled={allSongs.findIndex(s => s._id === id) === allSongs.length - 1}
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                <path d="M12.7 1a.7.7 0 0 0-.7.7v5.15L2.05 1.107A.7.7 0 0 0 1 1.712v12.575a.7.7 0 0 0 1.05.607L12 9.149V13.3a.7.7 0 0 0 .7.7h1.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-1.6z"/>
              </svg>
            </button>
          </div>
          <div className="time-progress">
            <div className="time-display">{formatTime(currentTime)}</div>
            <div className="progress-bar-large" onClick={seek}>
              <div 
                className="progress-fill-large" 
                style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              ></div>
            </div>
            <div className="time-display">{duration ? formatTime(duration) : (song.duration || '0:00')}</div>
          </div>
        </div>
      </div>

      <div className="song-details-info">
        <div className="info-section">
          <h2>Song Details</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Title</span>
              <span className="info-value">{song.title}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Artist</span>
              <span className="info-value">{song.artist}</span>
            </div>
            {song.album && (
              <div className="info-item">
                <span className="info-label">Album</span>
                <span className="info-value">{song.album}</span>
              </div>
            )}
            <div className="info-item">
              <span className="info-label">Duration</span>
              <span className="info-value">{song.duration}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Added</span>
              <span className="info-value">
                {new Date(song.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="info-section">
          <h2>About this song</h2>
          <p className="song-description">
            {song.title} by {song.artist} is a popular track
            {song.album && ` from the album "${song.album}"`}.
            Enjoy this amazing music on Spotify!
          </p>
        </div>

        {song.lyrics && (
          <div className="info-section lyrics-section">
            <h2>Lyrics</h2>
            <div className="lyrics-content">
              {song.lyrics.split('\n').map((line, index) => (
                <p key={index} className="lyrics-line">
                  {line || '\u00A0'}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SongDetails;
