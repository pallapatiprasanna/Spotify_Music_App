import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAudio } from '../context/AudioContext';
import { getImageUrl } from '../utils/imageHelper';
import './MiniPlayer.css';

function MiniPlayer() {
  const { currentSong, isPlaying, currentTime, duration, togglePlayPause, playNext, playPrevious, seek, formatTime, audioRef } = useAudio();
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [profileImage, setProfileImage] = useState('');
  const username = localStorage.getItem('username');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const response = await axios.get('http://localhost:5000/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.profileImage) {
          setProfileImage(response.data.profileImage);
        }
      } catch (error) {
        // silently fail
      }
    };
    fetchProfile();
  }, []);

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
      audioRef.current.muted = val === 0;
    }
    setIsMuted(val === 0);
    e.target.style.setProperty('--val', `${val * 100}%`);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.muted = false;
        audioRef.current.volume = volume || 0.5;
        setIsMuted(false);
        if (volume === 0) setVolume(0.5);
      } else {
        audioRef.current.muted = true;
        setIsMuted(true);
      }
    }
  };

  const getVolumeIcon = () => {
    if (isMuted || volume === 0) return '🔇';
    if (volume < 0.3) return '🔈';
    if (volume < 0.7) return '🔉';
    return '🔊';
  };

  if (!currentSong) return null;

  return (
    <div className="mini-player">
      <div className="mini-player-left">
        <div
          className="mini-profile-avatar"
          onClick={() => navigate('/profile')}
          title={username}
        >
          {profileImage ? (
            <img
              src={`http://localhost:5000${profileImage}`}
              alt={username}
            />
          ) : (
            username?.charAt(0).toUpperCase()
          )}
        </div>
        <div className="mini-left-song" onClick={() => navigate(`/song/${currentSong._id}`)} style={{ cursor: 'pointer' }}>
          <div className="mini-cover">
            {currentSong.coverImage && (
              <img src={getImageUrl(currentSong.coverImage)} alt={currentSong.title} />
            )}
          </div>
          <div className="mini-info">
            <div className="mini-title">{currentSong.title}</div>
            <div className="mini-artist">{currentSong.artist}</div>
          </div>
        </div>
      </div>

      <div className="mini-player-center">
        <div className="mini-controls">
          <button onClick={playPrevious} title="Previous">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.3 1a.7.7 0 0 1 .7.7v5.15l9.95-5.744a.7.7 0 0 1 1.05.606v12.575a.7.7 0 0 1-1.05.607L4 9.149V13.3a.7.7 0 0 1-.7.7H1.7a.7.7 0 0 1-.7-.7V1.7a.7.7 0 0 1 .7-.7h1.6z"/>
            </svg>
          </button>
          <button className="mini-play-btn" onClick={togglePlayPause}>
            {isPlaying ? (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M2.7 1a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7H2.7zm8 0a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-2.6z"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/>
              </svg>
            )}
          </button>
          <button onClick={playNext} title="Next">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M12.7 1a.7.7 0 0 0-.7.7v5.15L2.05 1.107A.7.7 0 0 0 1 1.712v12.575a.7.7 0 0 0 1.05.607L12 9.149V13.3a.7.7 0 0 0 .7.7h1.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-1.6z"/>
            </svg>
          </button>
        </div>
        <div className="mini-progress">
          <span>{formatTime(currentTime)}</span>
          <div className="mini-progress-bar" onClick={seek}>
            <div
              className="mini-progress-fill"
              style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
            />
          </div>
          <span>{duration ? formatTime(duration) : (currentSong.duration || '0:00')}</span>
        </div>
      </div>

      <div className="mini-player-right">
        <span onClick={toggleMute} style={{ cursor: 'pointer', fontSize: '16px' }} title={isMuted ? 'Unmute' : 'Mute'}>
          {getVolumeIcon()}
        </span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="volume-slider"
          title={`Volume: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
          style={{
            background: `linear-gradient(to right, #1db954 0%, #1db954 ${(isMuted ? 0 : volume) * 100}%, #4d4d4d ${(isMuted ? 0 : volume) * 100}%, #4d4d4d 100%)`
          }}
        />
      </div>
    </div>
  );
}

export default MiniPlayer;
