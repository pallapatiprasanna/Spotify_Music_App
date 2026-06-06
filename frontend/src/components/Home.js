import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './Home.css';

function Home() {
  const [songs, setSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [subscription, setSubscription] = useState('free');
  const [skipCount, setSkipCount] = useState(0);
  const [userEmail, setUserEmail] = useState('');
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [showRecentMenu, setShowRecentMenu] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const username = localStorage.getItem('username');
  const userRole = localStorage.getItem('role');
  const isAdmin = userRole === 'admin';
  const navigate = useNavigate();
  const audioRef = React.useRef(null);

  useEffect(() => {
    audioRef.current = new Audio();
    const audio = audioRef.current;
    
    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      handleNext();
    };
    
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);
    
    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
    };
  }, []);

  const [profileImage, setProfileImage] = useState('');

  useEffect(() => {
    fetchSongs();
    fetchSubscription();
    loadRecentlyPlayed();
    fetchProfileImage();
  }, []);

  const fetchProfileImage = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.profileImage) {
        setProfileImage(response.data.profileImage);
      }
    } catch (error) {
      console.error('Error fetching profile image:', error);
    }
  };

  useEffect(() => {
    console.log('Recently played updated:', recentlyPlayed.length, 'songs');
  }, [recentlyPlayed]);

  useEffect(() => {
    // Close menu when clicking outside
    const handleClickOutside = (event) => {
      if (showRecentMenu && !event.target.closest('.recent-menu-container')) {
        setShowRecentMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showRecentMenu]);

  const fetchSongs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/songs', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('✅ Songs received:', response.data.length, 'songs');
      console.log('First song:', response.data[0]);
      setSongs(response.data);
      setFilteredSongs(response.data);
      
      // Clean up recently played - remove songs that no longer exist
      const saved = localStorage.getItem('recentlyPlayed');
      if (saved) {
        const parsed = JSON.parse(saved);
        const validIds = new Set(response.data.map(s => s._id));
        const cleaned = parsed.filter(s => validIds.has(s._id));
        if (cleaned.length !== parsed.length) {
          localStorage.setItem('recentlyPlayed', JSON.stringify(cleaned));
          setRecentlyPlayed(cleaned);
        }
      }
      
      // Clean up recently played - remove songs that no longer exist
      const savedRecent = localStorage.getItem('recentlyPlayed');
      if (savedRecent) {
        const recentParsed = JSON.parse(savedRecent);
        const validIds = new Set(response.data.map(s => s._id));
        const cleaned = recentParsed.filter(s => validIds.has(s._id));
        if (cleaned.length !== recentParsed.length) {
          localStorage.setItem('recentlyPlayed', JSON.stringify(cleaned));
          setRecentlyPlayed(cleaned);
        }
      }
      
      // Extract unique artists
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
      
      // Extract unique albums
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
      console.error('❌ Error fetching songs:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
      setLoading(false);
    }
  };

  const fetchSubscription = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/auth/subscription', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubscription(response.data.subscription);
      setUserEmail(response.data.email);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      // If user not found, force logout
      if (error.response?.status === 404 || error.response?.data?.message === 'User not found') {
        localStorage.clear();
        navigate('/login');
      }
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setShowSuggestions(query.trim().length > 0);
    if (query.trim() === '') {
      setFilteredSongs(songs);
    } else {
      const filtered = songs.filter(song => 
        song.title.toLowerCase().includes(query.toLowerCase()) ||
        song.artist.toLowerCase().includes(query.toLowerCase()) ||
        (song.album && song.album.toLowerCase().includes(query.toLowerCase()))
      );
      setFilteredSongs(filtered);
    }
  };

  const getSuggestions = () => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const suggestions = [];

    // Song matches
    songs.forEach(song => {
      if (song.title.toLowerCase().includes(q)) {
        suggestions.push({ type: 'song', label: song.title, sub: song.artist, id: song._id });
      }
    });

    // Artist matches (unique)
    const addedArtists = new Set();
    songs.forEach(song => {
      if (song.artist.toLowerCase().includes(q) && !addedArtists.has(song.artist)) {
        suggestions.push({ type: 'artist', label: song.artist, sub: 'Artist', name: song.artist });
        addedArtists.add(song.artist);
      }
    });

    // Album matches (unique)
    const addedAlbums = new Set();
    songs.forEach(song => {
      if (song.album && song.album.toLowerCase().includes(q) && !addedAlbums.has(song.album)) {
        suggestions.push({ type: 'album', label: song.album, sub: song.artist, name: song.album });
        addedAlbums.add(song.album);
      }
    });

    return suggestions.slice(0, 8);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const goToProfile = () => {
    navigate('/profile');
  };

  const loadRecentlyPlayed = () => {
    const saved = localStorage.getItem('recentlyPlayed');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Remove duplicates by _id
      const unique = parsed.filter((song, index, self) =>
        index === self.findIndex(s => s._id === song._id)
      );
      setRecentlyPlayed(unique);
      localStorage.setItem('recentlyPlayed', JSON.stringify(unique));
    }
  };

  const addToRecentlyPlayed = (song) => {
    console.log('Adding to recently played:', song.title);
    let recent = [...recentlyPlayed];
    
    // Remove if already exists
    recent = recent.filter(s => s._id !== song._id);
    
    // Add to beginning
    recent.unshift(song);
    
    // Keep only last 6
    recent = recent.slice(0, 6);
    
    console.log('Updated recently played:', recent.length, 'songs');
    setRecentlyPlayed(recent);
    localStorage.setItem('recentlyPlayed', JSON.stringify(recent));
  };

  const removeFromRecentlyPlayed = (songId, e) => {
    e.stopPropagation(); // Prevent navigation when clicking delete
    const updated = recentlyPlayed.filter(s => s._id !== songId);
    setRecentlyPlayed(updated);
    localStorage.setItem('recentlyPlayed', JSON.stringify(updated));
  };

  const playSong = async (song) => {
    if (currentSong?._id === song._id && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      setCurrentSong(song);
      addToRecentlyPlayed(song);
      if (song.audioUrl) {
        try {
          audioRef.current.src = `http://localhost:5000${song.audioUrl}`;
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (error) {
          console.log('Playback error:', error);
          setIsPlaying(false);
        }
      }
    }
  };

  const togglePlayPause = async () => {
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (error) {
        console.log('Playback error:', error);
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e) => {
    const progressBar = e.currentTarget;
    const clickX = e.nativeEvent.offsetX;
    const width = progressBar.offsetWidth;
    const newTime = (clickX / width) * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handlePrevious = () => {
    if (!currentSong) return;
    
    // Free users have skip limit (admin exempt)
    if (subscription === 'free' && !isAdmin) {
      if (skipCount >= 6) {
        alert('⚠️ Skip limit reached!\n\nFree users can only skip 6 times per hour.\n\nUpgrade to Premium for unlimited skips!');
        return;
      }
      setSkipCount(skipCount + 1);
    }
    
    const currentIndex = songs.findIndex(s => s._id === currentSong._id);
    if (currentIndex > 0) {
      playSong(songs[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (!currentSong) return;
    
    // Free users have skip limit (admin exempt)
    if (subscription === 'free' && !isAdmin) {
      if (skipCount >= 6) {
        alert('⚠️ Skip limit reached!\n\nFree users can only skip 6 times per hour.\n\nUpgrade to Premium for unlimited skips!');
        return;
      }
      setSkipCount(skipCount + 1);
    }
    
    const currentIndex = songs.findIndex(s => s._id === currentSong._id);
    if (currentIndex < songs.length - 1) {
      playSong(songs[currentIndex + 1]);
    }
  };

  return (
    <div className="home-container">
      <div className="sidebar">
        <div className="logo">
          <img src="/images/logo.svg" alt="Spotify" className="logo-img" />
        </div>
        
        
        <nav>
          <a href="#" className="active">
            <span className="nav-icon">🏠</span> Home
          </a>
          <a href="#">
            <span className="nav-icon">🔍</span> Search
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/library'); }}>
            <span className="nav-icon">📚</span> Your Library
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/playlists'); }}>
            <span className="nav-icon">➕</span> Create Playlist
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/liked-songs'); }}>
            <span className="nav-icon">❤️</span> Liked Songs
          </a>
        </nav>

      </div>
      
      <div className="main-content">
        <div className="header">
          <div className="header-left">
            <h1>Welcome, {username}!</h1>
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input 
                type="text" 
                placeholder="Search for songs, artists, or albums..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="search-input"
              />
              {searchQuery && (
                <button 
                  className="clear-search"
                  onClick={() => handleSearch('')}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <div className="header-actions">
            <button className="btn-profile" onClick={() => navigate('/settings')}>
              ⚙️ Settings
            </button>
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        <div className="content-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>
              {searchQuery ? `Search Results (${filteredSongs.length})` : 'Your Music'}
            </h2>
            {isAdmin && (
              <button className="btn-add-song" onClick={() => navigate('/manage-songs')}>
                ⚙️ Manage Songs
              </button>
            )}
          </div>
          
          {subscription === 'free' && skipCount > 0 && (
            <div className="skip-warning">
              ⚠️ Skips used: {skipCount}/6 per hour
              {skipCount >= 6 && ' - Limit reached! '}
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('/premium'); }}>
                Upgrade to Premium
              </a>
            </div>
          )}

          {/* Recently Played Section */}
          {!searchQuery && (
            <div className="recently-played-section">
              <h2 style={{ marginBottom: '20px' }}>
                Recently Played {recentlyPlayed.length > 0 && `(${recentlyPlayed.length})`}
              </h2>
              {recentlyPlayed.length > 0 ? (
                <div className="recently-played-grid">
                  {recentlyPlayed.map((song) => (
                    <div 
                      key={song._id} 
                      className="recently-played-card"
                    >
                      <div 
                        className="recently-played-clickable"
                        onClick={() => navigate(`/song/${song._id}`)}
                      >
                        <div className="recently-played-cover">
                          <img 
                            src={getImageUrl(song.coverImage) || '/images/default-cover.png'} 
                            alt={song.title}
                          />
                          <div className="play-overlay-small">
                            <span>▶</span>
                          </div>
                        </div>
                        <div className="recently-played-info">
                          <div className="recently-played-title">{song.title}</div>
                          <div className="recently-played-artist">{song.artist}</div>
                        </div>
                      </div>
                      <div className="recent-menu-container">
                        <button 
                          className="btn-recent-menu"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowRecentMenu(showRecentMenu === song._id ? null : song._id);
                          }}
                        >
                          ⋯
                        </button>
                        {showRecentMenu === song._id && (
                          <div className="recent-menu-dropdown">
                            <button 
                              className="recent-menu-item danger"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFromRecentlyPlayed(song._id, e);
                                setShowRecentMenu(null);
                              }}
                            >
                              🗑️ Remove from Recently Played
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#b3b3b3', fontSize: '14px' }}>
                  Click on any song to start building your recently played list
                </p>
              )}
            </div>
          )}

          {/* Mood Section */}
          {!searchQuery && (
            <div className="mood-section">
              <h2>🎭 Mood-based Playlists</h2>
              <div className="mood-grid">
                {[
                  { key: 'happy', label: 'Happy', emoji: '😊', color: '#FFD700', bg: 'linear-gradient(135deg, #FFD700, #FFA500)' },
                  { key: 'chill', label: 'Chill', emoji: '😌', color: '#1db954', bg: 'linear-gradient(135deg, #1db954, #17a349)' },
                  { key: 'workout', label: 'Workout', emoji: '💪', color: '#FF4500', bg: 'linear-gradient(135deg, #FF4500, #FF6347)' },
                  { key: 'focus', label: 'Focus', emoji: '🎯', color: '#6C63FF', bg: 'linear-gradient(135deg, #6C63FF, #4834d4)' },
                ].map(mood => {
                  const moodSongs = songs.filter(s => s.mood === mood.key);
                  return (
                    <div
                      key={mood.key}
                      className="mood-card"
                      style={{ background: mood.bg }}
                      onClick={() => navigate(`/mood/${mood.key}`)}
                    >
                      <div className="mood-emoji">{mood.emoji}</div>
                      <div className="mood-label">{mood.label}</div>
                      <div className="mood-count">{songs.filter(s => s.mood === mood.key).length} songs</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Artists Section */}
          {!searchQuery && artists.length > 0 && (
            <div className="artists-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Popular Artists</h2>
                <button className="btn-see-all" onClick={() => navigate('/artists')}>
                  See all
                </button>
              </div>
              <div className="artists-grid">
                {artists.slice(0, 6).map((artist, index) => (
                  <div 
                    key={index} 
                    className="artist-card-home"
                    onClick={() => navigate(`/artist/${encodeURIComponent(artist.name)}`)}
                  >
                    <div className="artist-image-home">
                      {(artist.artistImage || artist.coverImage) && (
                        <img 
                          src={getImageUrl(artist.artistImage) || getImageUrl(artist.coverImage)} 
                          alt={artist.name}
                          onError={(e) => { e.target.src = '/images/default-avatar.svg'; }}
                        />
                      )}
                      <div className="artist-play-overlay">
                        <span>▶</span>
                      </div>
                    </div>
                    <div className="artist-name-home">{artist.name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Albums/Movies Section */}
          {!searchQuery && albums.length > 0 && (
            <div className="albums-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Popular Albums</h2>
                <button className="btn-see-all" onClick={() => navigate('/albums')}>
                  See all
                </button>
              </div>
              <div className="albums-grid">
                {albums.slice(0, 6).map((album, index) => (
                  <div 
                    key={index} 
                    className="album-card-home"
                    onClick={() => navigate(`/album/${encodeURIComponent(album.name)}`)}
                  >
                    <div className="album-image-home">
                      {album.coverImage && (
                        <img src={getImageUrl(album.coverImage)} alt={album.name} />
                      )}
                      <div className="album-play-overlay">
                        <span>▶</span>
                      </div>
                    </div>
                    <div className="album-name-home">{album.name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Popular Songs Section */}
          {!searchQuery && songs.filter(s => !s.section || s.section === 'popular' || s.section === 'both').length > 0 && (
            <div className="content-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Popular Songs</h2>
              </div>
              <div className="songs-grid">
                {songs.filter(s => !s.section || s.section === 'popular' || s.section === 'both').slice(0, 12).map((song) => (
                  <div 
                    key={song._id} 
                    className="song-card"
                  >
                    <div 
                      className="song-cover"
                      onClick={() => {
                        addToRecentlyPlayed(song);
                        navigate(`/song/${song._id}`);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <img 
                        src={getImageUrl(song.coverImage) || '/images/default-cover.png'} 
                        alt={song.title} 
                        className="cover-image"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <div className="play-overlay">
                        <span style={{ fontSize: '24px', marginLeft: '3px' }}>▶</span>
                      </div>
                    </div>
                    <div 
                      className="song-info"
                      onClick={() => {
                        addToRecentlyPlayed(song);
                        navigate(`/song/${song._id}`);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="song-title">{song.title}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trending Songs Section */}
          {!searchQuery && songs.filter(s => !s.section || s.section === 'trending' || s.section === 'both').length > 0 && (
            <div className="trending-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Trending Songs</h2>
                <button className="btn-see-all" onClick={() => navigate('/all-songs')}>
                  See all
                </button>
              </div>
              <div className="trending-grid">
                {songs.filter(s => !s.section || s.section === 'trending' || s.section === 'both').slice(0, 6).map((song) => (
                  <div
                    key={song._id}
                    className="trending-card"
                    onClick={() => {
                      addToRecentlyPlayed(song);
                      navigate(`/song/${song._id}`);
                    }}
                  >
                    <div className="trending-cover">
                      <img
                        src={getImageUrl(song.coverImage) || '/images/default-cover.png'}
                        alt={song.title}
                        className="trending-cover-img"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                      <div className="trending-play-overlay">
                        <span>▶</span>
                      </div>
                    </div>
                    <div className="trending-info">
                      <div className="trending-title">{song.title}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {loading ? (
            <p>Loading...</p>
          ) : searchQuery && filteredSongs.length > 0 ? (
            <div>
              <h2 style={{ marginBottom: '20px' }}>Search Results ({filteredSongs.length})</h2>
              <div className="songs-grid">
                {filteredSongs.map((song) => (
                  <div 
                    key={song._id} 
                    className="song-card"
                  >
                    <div 
                      className="song-cover"
                      onClick={() => {
                        addToRecentlyPlayed(song);
                        navigate(`/song/${song._id}`);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <img 
                        src={getImageUrl(song.coverImage) || '/images/default-cover.png'} 
                        alt={song.title} 
                        className="cover-image"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <div className="play-overlay">
                        <span style={{ fontSize: '24px', marginLeft: '3px' }}>▶</span>
                      </div>
                    </div>
                    <div 
                      className="song-info"
                      onClick={() => {
                        addToRecentlyPlayed(song);
                        navigate(`/song/${song._id}`);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="song-title">{song.title}</div>
                      <div className="song-artist">{song.artist}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : searchQuery && filteredSongs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <img src="/images/empty-states/no-songs.svg" alt="No songs" />
              </div>
              <p>No songs found for "{searchQuery}"</p>
              <p>Try searching with different keywords</p>
              <button className="btn-add-song" onClick={() => handleSearch('')} style={{ marginTop: '20px' }}>
                Clear Search
              </button>
            </div>
          ) : !searchQuery && songs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <img src="/images/empty-states/no-songs.svg" alt="No songs" />
              </div>
              <p>No songs available yet.</p>
              <p>Start adding music to your library!</p>
              <button className="btn-add-song" onClick={() => navigate('/add-song')} style={{ marginTop: '20px' }}>
                ➕ Add Your First Song
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="player">
        <div className="player-content">
          <div className="player-info">
            {currentSong ? (
              <div className="now-playing">
                <div className="now-playing-cover">
                  {currentSong.coverImage && (
                    <img src={getImageUrl(currentSong.coverImage)} alt={currentSong.title} />
                  )}
                </div>
                <div className="now-playing-details">
                  <div className="now-playing-title">{currentSong.title}</div>
                  <div className="now-playing-artist">{currentSong.artist}</div>
                </div>
              </div>
            ) : (
              <div className="user-info-player">
                <div 
                  className="user-avatar"
                  onClick={() => navigate('/profile')}
                  style={{ cursor: 'pointer', overflow: 'hidden' }}
                  title="View Profile"
                >
                  {profileImage ? (
                    <img 
                      src={`http://localhost:5000${profileImage}`} 
                      alt={username}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                    />
                  ) : (
                    username?.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="now-playing-details">
                  <div 
                    className="now-playing-title" 
                    style={{ background: 'linear-gradient(90deg, #1db954, #1ed760)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: '700', cursor: 'pointer' }}
                    onClick={() => navigate('/profile')}
                  >
                    {username}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="player-center">
            <div className="player-controls">
              <button className="ctrl-btn" onClick={handlePrevious} disabled={!currentSong} title="Previous">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3.3 1a.7.7 0 0 1 .7.7v5.15l9.95-5.744a.7.7 0 0 1 1.05.606v12.575a.7.7 0 0 1-1.05.607L4 9.149V13.3a.7.7 0 0 1-.7.7H1.7a.7.7 0 0 1-.7-.7V1.7a.7.7 0 0 1 .7-.7h1.6z"/>
                </svg>
              </button>
              <button className="play-btn" onClick={togglePlayPause} disabled={!currentSong}>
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
              <button className="ctrl-btn" onClick={handleNext} disabled={!currentSong} title="Next">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M12.7 1a.7.7 0 0 0-.7.7v5.15L2.05 1.107A.7.7 0 0 0 1 1.712v12.575a.7.7 0 0 0 1.05.607L12 9.149V13.3a.7.7 0 0 0 .7.7h1.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-1.6z"/>
                </svg>
              </button>
            </div>
            <div className="player-progress">
              <span className="time-current">{formatTime(currentTime)}</span>
              <div className="progress-bar" onClick={handleSeek}>
                <div 
                  className="progress-fill" 
                  style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                ></div>
              </div>
              <span className="time-duration">{formatTime(duration) || (currentSong ? currentSong.duration : '0:00')}</span>
            </div>
          </div>
          <div className="player-volume">
            <span>🔊</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
