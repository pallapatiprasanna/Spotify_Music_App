import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AudioProvider } from './context/AudioContext';
import MiniPlayer from './components/MiniPlayer';
import Login from './components/Login';
import Signup from './components/Signup';
import ForgotPassword from './components/ForgotPassword';
import Home from './components/Home';
import Profile from './components/Profile';
import EditProfile from './components/EditProfile';
import AddSong from './components/AddSong';
import AdminPanel from './components/AdminPanel';
import Premium from './components/Premium';
import Settings from './components/Settings';
import SongDetails from './components/SongDetails';
import LikedSongs from './components/LikedSongs';
import Library from './components/Library';
import Artist from './components/Artist';
import Album from './components/Album';
import Playlists from './components/Playlists';
import PlaylistView from './components/PlaylistView';
import ManageSongs from './components/ManageSongs';
import AllSongs from './components/AllSongs';
import AllAlbums from './components/AllAlbums';
import AllArtists from './components/AllArtists';
import MoodPlaylist from './components/MoodPlaylist';
import './App.css';

function App() {
  const isAuthenticated = () => {
    return localStorage.getItem('token') !== null;
  };

  const PrivateRoute = ({ children }) => {
    return isAuthenticated() ? children : <Navigate to="/login" />;
  };

  const ConditionalMiniPlayer = () => {
    const location = useLocation();
    const hiddenPaths = ['/login', '/signup', '/forgot-password'];
    if (hiddenPaths.includes(location.pathname)) return null;
    return <MiniPlayer />;
  };

  return (
    <AudioProvider>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="App">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route 
            path="/" 
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/edit-profile" 
            element={
              <PrivateRoute>
                <EditProfile />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/add-song" 
            element={
              <PrivateRoute>
                <AddSong />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <PrivateRoute>
                <AdminPanel />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/premium" 
            element={
              <PrivateRoute>
                <Premium />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/song/:id" 
            element={
              <PrivateRoute>
                <SongDetails />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/liked-songs" 
            element={
              <PrivateRoute>
                <LikedSongs />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/library" 
            element={
              <PrivateRoute>
                <Library />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/manage-songs" 
            element={
              <PrivateRoute>
                <ManageSongs />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/all-songs" 
            element={
              <PrivateRoute>
                <AllSongs />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/albums" 
            element={
              <PrivateRoute>
                <AllAlbums />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/artists" 
            element={
              <PrivateRoute>
                <AllArtists />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/artist/:artistName" 
            element={
              <PrivateRoute>
                <Artist />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/album/:albumName" 
            element={
              <PrivateRoute>
                <Album />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/playlists" 
            element={
              <PrivateRoute>
                <Playlists />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/playlist/:id" 
            element={
              <PrivateRoute>
                <PlaylistView />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/mood/:mood" 
            element={
              <PrivateRoute>
                <MoodPlaylist />
              </PrivateRoute>
            } 
          />
        </Routes>
        <ConditionalMiniPlayer />
      </div>
    </Router>
    </AudioProvider>
  );
}

export default App;
