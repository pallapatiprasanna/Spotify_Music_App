import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const AudioContext = createContext();

export function AudioProvider({ children }) {
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queue, setQueue] = useState([]);
  const audioRef = useRef(new Audio());

  useEffect(() => {
    const audio = audioRef.current;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      playNext();
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [queue, currentSong]);

  const playSong = async (song, songList = []) => {
    if (!song) return;

    if (currentSong?._id === song._id && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    setCurrentSong(song);
    if (songList.length > 0) setQueue(songList);

    if (song.audioUrl) {
      try {
        audioRef.current.src = `http://localhost:5000${song.audioUrl}`;
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (error) {
        console.log('Playback error:', error);
        setIsPlaying(false);
      }
    } else {
      setIsPlaying(false);
    }
  };

  const togglePlayPause = async () => {
    if (!currentSong) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (error) {
        setIsPlaying(false);
      }
    }
  };

  const playNext = () => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex(s => s._id === currentSong._id);
    if (idx < queue.length - 1) {
      playSong(queue[idx + 1], queue);
    }
  };

  const playPrevious = () => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex(s => s._id === currentSong._id);
    if (idx > 0) {
      playSong(queue[idx - 1], queue);
    }
  };

  const seek = (e) => {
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

  return (
    <AudioContext.Provider value={{
      currentSong, setCurrentSong,
      isPlaying, setIsPlaying,
      currentTime, duration,
      queue, setQueue,
      playSong, togglePlayPause,
      playNext, playPrevious,
      seek, formatTime,
      audioRef
    }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  return useContext(AudioContext);
}
