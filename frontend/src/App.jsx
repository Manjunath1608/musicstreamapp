import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import './App.css';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';

// Components
import Player from './components/Player';
import MusicSearch from './components/MusicSearch';
import Favorites from './components/Favorites';
import Browse from './components/Browse';

// Mock data
const initialPlaylist = [
  {
    id: '1',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    audioUrl: 'https://filesamples.com/samples/audio/mp3/sample1.mp3',
    coverArt: 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Weeknd_-_Blinding_Lights.png',
    duration: 200,
    genre: 'Pop',
    category: 'music',
    playCount: 1250
  },
  {
    id: '2',
    title: 'Shape of You',
    artist: 'Ed Sheeran',
    audioUrl: 'https://filesamples.com/samples/audio/mp3/sample2.mp3',
    coverArt: 'https://upload.wikimedia.org/wikipedia/en/b/b4/Ed_Sheeran_-_Shape_of_You_%28Single%29.png',
    duration: 234,
    genre: 'Pop',
    category: 'music',
    playCount: 980
  }
];

const initialPlaylists = [
  {
    id: 'pl1',
    name: 'Chill Vibes',
    description: 'Relaxing tracks for your day',
    coverArt: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop',
    tracks: ['1'],
    creator: 'User',
    isPublic: true,
    trackCount: 12
  }
];

// Protected Route Component (defined OUTSIDE App function)
const ProtectedRoute = ({ children, isAuthenticated, user, requireAdmin = false }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (requireAdmin && user?.role !== 'admin') {
    return <Navigate to="/" />;
  }
  
  return children;
};

// Public Route Component (defined OUTSIDE App function)
const PublicRoute = ({ children, isAuthenticated }) => {
  if (isAuthenticated) {
    return <Navigate to="/" />;
  }
  return children;
};

function App() {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [playlist, setPlaylist] = useState(initialPlaylist);
  const [userPlaylists, setUserPlaylists] = useState(initialPlaylists);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);

  // Load user data on startup
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(storedUser));
    }
    
    const storedFavorites = localStorage.getItem('favorites');
    const storedRecent = localStorage.getItem('recentlyPlayed');
    const storedPlaylists = localStorage.getItem('userPlaylists');
    
    if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
    if (storedRecent) setRecentlyPlayed(JSON.parse(storedRecent));
    if (storedPlaylists) setUserPlaylists(JSON.parse(storedPlaylists));
    
    // Resume last played track
    const lastTrack = localStorage.getItem('lastTrack');
    if (lastTrack) {
      setCurrentTrack(JSON.parse(lastTrack));
    }
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('recentlyPlayed', JSON.stringify(recentlyPlayed));
  }, [recentlyPlayed]);

  useEffect(() => {
    localStorage.setItem('userPlaylists', JSON.stringify(userPlaylists));
  }, [userPlaylists]);

  useEffect(() => {
    if (currentTrack) {
      localStorage.setItem('lastTrack', JSON.stringify(currentTrack));
    }
  }, [currentTrack]);

  const addNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData));
    addNotification(`Welcome back, ${userData.username}!`, 'success');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentTrack(null);
    addNotification('Logged out successfully', 'info');
  };

  const addToRecentlyPlayed = (track) => {
    setRecentlyPlayed(prev => {
      const filtered = prev.filter(t => t.id !== track.id);
      return [track, ...filtered].slice(0, 10);
    });
  };

  const toggleFavorite = (track) => {
    setFavorites(prev => {
      const isFavorite = prev.some(t => t.id === track.id);
      if (isFavorite) {
        addNotification(`Removed "${track.title}" from favorites`, 'info');
        return prev.filter(t => t.id !== track.id);
      } else {
        addNotification(`Added "${track.title}" to favorites`, 'success');
        return [...prev, { ...track, favoritedAt: new Date().toISOString() }];
      }
    });
  };

  const playTrack = (track) => {
    const playableTrack = {
      ...track,
      id: track.id || `track_${Date.now()}`,
      audioUrl: track.audioUrl || 'https://filesamples.com/samples/audio/mp3/sample1.mp3',
      coverArt: track.coverArt || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop',
    };
    
    setCurrentTrack(playableTrack);
    setIsPlaying(true);
    addToRecentlyPlayed(playableTrack);
  };

  const createPlaylist = (name, description = '', isPublic = true) => {
    const newPlaylist = {
      id: `pl_${Date.now()}`,
      name,
      description,
      coverArt: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop',
      tracks: [],
      creator: user?.username || 'User',
      isPublic,
      trackCount: 0,
      createdAt: new Date().toISOString()
    };
    
    setUserPlaylists(prev => [...prev, newPlaylist]);
    addNotification(`Playlist "${name}" created`, 'success');
    return newPlaylist;
  };

  const addToPlaylist = (playlistId, trackId) => {
    setUserPlaylists(prev => prev.map(playlist => {
      if (playlist.id === playlistId && !playlist.tracks.includes(trackId)) {
        addNotification('Track added to playlist', 'success');
        return {
          ...playlist,
          tracks: [...playlist.tracks, trackId],
          trackCount: playlist.trackCount + 1
        };
      }
      return playlist;
    }));
  };

  return (
    <Router>
      <div className="App">
        {/* Notifications */}
        <div className="notifications-container">
          {notifications.map(notification => (
            <div 
              key={notification.id} 
              className={`notification notification-${notification.type}`}
            >
              {notification.message}
            </div>
          ))}
        </div>
        
        <Navigation 
          isAuthenticated={isAuthenticated} 
          user={user} 
          onLogout={handleLogout}
          favorites={favorites}
        />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={
              <Home 
                playTrack={playTrack}
                toggleFavorite={toggleFavorite}
                favorites={favorites}
                isAuthenticated={isAuthenticated}
              />
            } />
            
            <Route path="/login" element={
              <PublicRoute isAuthenticated={isAuthenticated}>
                <Login onLogin={handleLogin} />
              </PublicRoute>
            } />
            
            <Route path="/signup" element={
              <PublicRoute isAuthenticated={isAuthenticated}>
                <Signup />
              </PublicRoute>
            } />
            
            <Route path="/search" element={
              <SearchPage 
                playTrack={playTrack} 
                toggleFavorite={toggleFavorite}
                isAuthenticated={isAuthenticated}
                addToPlaylist={addToPlaylist}
                userPlaylists={userPlaylists}
              />
            } />
            
            <Route path="/browse" element={<BrowsePage />} />
            
            <Route path="/browse" element={
              <Browse 
                playTrack={playTrack} 
                toggleFavorite={toggleFavorite}
                playlist={playlist}
                userPlaylists={userPlaylists}
                addToPlaylist={addToPlaylist}
             />
            } />
            <Route path="/favorites" element={
              <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
                <Favorites 
                  favorites={favorites}
                  playTrack={playTrack}
                  toggleFavorite={toggleFavorite}
                  userPlaylists={userPlaylists}
                  addToPlaylist={addToPlaylist}
                />
              </ProtectedRoute>
            } />
            
            <Route path="/playlists" element={
              <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
                <PlaylistsPage />
              </ProtectedRoute>
            } />
            
            <Route path="/playlist/:id" element={
              <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
                <PlaylistDetailPage />
              </ProtectedRoute>
            } />
            
            <Route path="/podcasts" element={
              <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
                <PodcastsPage />
              </ProtectedRoute>
            } />
            
            <Route path="/admin" element={
              <ProtectedRoute isAuthenticated={isAuthenticated} user={user} requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            
            {/* 404 Route */}
            <Route path="*" element={
              <div className="not-found">
                <h1>404 - Page Not Found</h1>
                <p>The page you're looking for doesn't exist.</p>
                <Link to="/" className="btn btn-primary">
                  Go Home
                </Link>
              </div>
            } />
          </Routes>
        </main>
        
        {/* Global Player */}
        {currentTrack && (
          <Player 
            currentTrack={currentTrack}
            playlist={playlist}
            onTrackChange={setCurrentTrack}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
          />
        )}
      </div>
    </Router>
  );
}

// Navigation Component
function Navigation({ isAuthenticated, user, onLogout, favorites }) {
  const location = useLocation();
  
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="logo">
          <span className="logo-icon">🎵</span>
          <span className="logo-text">MusicStream</span>
        </Link>
      </div>
      
      <div className="navbar-menu">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Home
        </Link>
        <Link to="/browse" className={`nav-link ${location.pathname === '/browse' ? 'active' : ''}`}>
          Browse
        </Link>
        <Link to="/search" className={`nav-link ${location.pathname === '/search' ? 'active' : ''}`}>
          Search
        </Link>
        
        {isAuthenticated && (
          <>
            <Link to="/playlists" className={`nav-link ${location.pathname === '/playlists' ? 'active' : ''}`}>
              Playlists
            </Link>
            <Link to="/favorites" className={`nav-link ${location.pathname === '/favorites' ? 'active' : ''}`}>
              Favorites {favorites.length > 0 && <span className="badge">{favorites.length}</span>}
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>
                Admin
              </Link>
            )}
          </>
        )}
      </div>
      
      <div className="navbar-actions">
        {isAuthenticated ? (
          <div className="user-menu">
            <div className="user-info">
              <span className="username">{user?.username}</span>
              {user?.role === 'admin' && <span className="admin-badge">ADMIN</span>}
            </div>
            <button onClick={onLogout} className="btn btn-outline btn-small">
              Logout
            </button>
          </div>
        ) : (
          <div className="auth-buttons">
            <Link to="/login" className="btn btn-outline">
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

// Home Component
function Home({ playTrack, toggleFavorite, favorites, isAuthenticated }) {
  const [featured, setFeatured] = useState([]);
  
  useEffect(() => {
    // Mock featured content
    setFeatured([
      {
        id: 'f1',
        title: 'Stay',
        artist: 'The Kid LAROI, Justin Bieber',
        coverArt: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
        genre: 'Pop'
      },
      {
        id: 'f2',
        title: 'Good 4 U',
        artist: 'Olivia Rodrigo',
        coverArt: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop',
        genre: 'Pop'
      }
    ]);
  }, []);
  
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Unlimited Music Streaming</h1>
          <p>Discover millions of songs and podcasts. Free to start.</p>
          {!isAuthenticated && (
            <div className="hero-actions">
              <Link to="/signup" className="btn btn-primary btn-large">
                Start Free Trial
              </Link>
              <Link to="/browse" className="btn btn-outline btn-large">
                Browse Music
              </Link>
            </div>
          )}
        </div>
      </section>
      
      {/* Featured Music */}
      <section className="section">
        <h2 className="section-title">Featured Music</h2>
        <div className="track-grid">
          {featured.map(track => (
            <div key={track.id} className="track-card" onClick={() => playTrack(track)}>
              <img src={track.coverArt} alt={track.title} />
              <div className="track-info">
                <h3>{track.title}</h3>
                <p>{track.artist}</p>
                <button 
                  className="favorite-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(track);
                  }}
                >
                  {favorites.some(f => f.id === track.id) ? '❤️' : '🤍'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// Search Page Component
function SearchPage({ playTrack, toggleFavorite, isAuthenticated, addToPlaylist, userPlaylists }) {
  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Search Music</h1>
        <p>Find your favorite tracks and artists</p>
      </div>
      {isAuthenticated ? (
        <MusicSearch 
          playTrack={playTrack} 
          toggleFavorite={toggleFavorite}
          isAuthenticated={isAuthenticated}
          addToPlaylist={addToPlaylist}
          userPlaylists={userPlaylists}
        />
      ) : (
        <div className="auth-required">
          <p>Please login to search music</p>
          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
        </div>
      )}
    </div>
  );
}

// Simple Page Components
function BrowsePage() {
  return (
    <div className="browse-page">
      <h1>Browse Music</h1>
      <p>Browse functionality coming soon...</p>
    </div>
  );
}

function ProfilePage() {
  return (
    <div className="profile-page">
      <h1>User Profile</h1>
      <p>Profile functionality coming soon...</p>
    </div>
  );
}

function PlaylistsPage() {
  return (
    <div className="playlists-page">
      <h1>Playlists</h1>
      <p>Playlists functionality coming soon...</p>
    </div>
  );
}

function PlaylistDetailPage() {
  return (
    <div className="playlist-detail-page">
      <h1>Playlist Details</h1>
      <p>Playlist details functionality coming soon...</p>
    </div>
  );
}

function PodcastsPage() {
  return (
    <div className="podcasts-page">
      <h1>Podcasts</h1>
      <p>Podcasts functionality coming soon...</p>
    </div>
  );
}

export default App;