import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Favorites = ({ favorites, playTrack, toggleFavorite, userPlaylists, addToPlaylist }) => {
  const [filteredFavorites, setFilteredFavorites] = useState([]);
  const [sortBy, setSortBy] = useState('recent');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let filtered = [...favorites];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(track =>
        track.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(track => track.category === filterCategory);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.favoritedAt || 0) - new Date(a.favoritedAt || 0);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'artist':
          return a.artist.localeCompare(b.artist);
        case 'duration':
          return (b.duration || 0) - (a.duration || 0);
        default:
          return 0;
      }
    });
    
    setFilteredFavorites(filtered);
  }, [favorites, sortBy, filterCategory, searchTerm]);

  const getTotalDuration = () => {
    const totalSeconds = favorites.reduce((sum, track) => sum + (track.duration || 0), 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '--:--';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleAddToPlaylist = (playlistId, trackId) => {
    if (addToPlaylist && typeof addToPlaylist === 'function') {
      addToPlaylist(playlistId, trackId);
      setShowPlaylistMenu(false);
      setSelectedTrack(null);
    }
  };

  const handlePlayAll = () => {
    if (filteredFavorites.length > 0) {
      playTrack(filteredFavorites[0]);
    }
  };

  const handleShuffle = () => {
    if (filteredFavorites.length > 0) {
      const randomIndex = Math.floor(Math.random() * filteredFavorites.length);
      playTrack(filteredFavorites[randomIndex]);
    }
  };

  if (favorites.length === 0) {
    return (
      <div className="favorites-page empty">
        <div className="empty-state">
          <div className="empty-icon">❤️</div>
          <h1>Your Favorites</h1>
          <p>No favorite tracks yet. Start adding some by clicking the heart icon on any track!</p>
          <div className="empty-actions">
            <Link to="/search" className="btn btn-primary">
              Search Music
            </Link>
            <Link to="/browse" className="btn btn-outline">
              Browse Music
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <div className="header-content">
          <h1>Your Favorites</h1>
          <p className="subtitle">
            {favorites.length} {favorites.length === 1 ? 'track' : 'tracks'} • {getTotalDuration()} total
          </p>
        </div>
        
        <div className="header-actions">
          <button onClick={handlePlayAll} className="btn btn-primary btn-large">
            ▶ Play All
          </button>
          <button onClick={handleShuffle} className="btn btn-outline btn-large">
            🔀 Shuffle
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="favorites-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search favorites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            style={{ color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="clear-search"
            >
              ×
            </button>
          )}
        </div>
        
        <div className="filter-controls">
          <div className="filter-group">
            <label htmlFor="sortBy">Sort by:</label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="recent">Recently Added</option>
              <option value="title">Title (A-Z)</option>
              <option value="artist">Artist (A-Z)</option>
              <option value="duration">Duration</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label htmlFor="category">Category:</label>
            <select
              id="category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Categories</option>
              <option value="music">Music</option>
              <option value="podcast">Podcasts</option>
            </select>
          </div>
        </div>
      </div>

      {/* Favorites List */}
      <div className="favorites-list">
        <div className="list-header">
          <div className="header-number">#</div>
          <div className="header-title">Title</div>
          <div className="header-artist">Artist</div>
          <div className="header-album">Album</div>
          <div className="header-added">Date Added</div>
          <div className="header-duration">Duration</div>
          <div className="header-actions">Actions</div>
        </div>
        
        <div className="list-content">
          {filteredFavorites.map((track, index) => (
            <div key={track.id} className="favorite-item">
              <div className="cell-number">
                <span className="track-number">{index + 1}</span>
                <button 
                  onClick={() => playTrack(track)}
                  className="play-btn"
                  title="Play"
                >
                  ▶
                </button>
              </div>
              
              <div className="cell-title">
                <img 
                  src={track.coverArt} 
                  alt={track.title}
                  className="track-cover"
                />
                <div className="track-info">
                  <h4 className="track-name">{track.title}</h4>
                  <div className="track-genre">
                    {track.genre && <span className="genre-tag">{track.genre}</span>}
                    {track.category && <span className={`category-badge ${track.category}`}>{track.category}</span>}
                  </div>
                </div>
              </div>
              
              <div className="cell-artist">
                {track.artist}
              </div>
              
              <div className="cell-album">
                {track.album || 'Single'}
              </div>
              
              <div className="cell-added">
                {formatDate(track.favoritedAt)}
              </div>
              
              <div className="cell-duration">
                {formatDuration(track.duration)}
              </div>
              
              <div className="cell-actions">
                <button 
                  onClick={() => playTrack(track)}
                  className="action-btn play-btn"
                  title="Play"
                >
                  ▶
                </button>
                
                <button 
                  onClick={() => toggleFavorite(track)}
                  className="action-btn favorite-btn active"
                  title="Remove from favorites"
                >
                  ❤️
                </button>
                
                <button 
                  onClick={() => {
                    setSelectedTrack(track);
                    setShowPlaylistMenu(true);
                  }}
                  className="action-btn playlist-btn"
                  title="Add to playlist"
                >
                  ➕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="favorites-stats">
        <div className="stat-card">
          <h3>Total Favorites</h3>
          <p className="stat-number">{favorites.length}</p>
        </div>
        
        <div className="stat-card">
          <h3>Total Duration</h3>
          <p className="stat-number">{getTotalDuration()}</p>
        </div>
        
        <div className="stat-card">
          <h3>Music Tracks</h3>
          <p className="stat-number">
            {favorites.filter(t => t.category === 'music').length}
          </p>
        </div>
        
        <div className="stat-card">
          <h3>Podcasts</h3>
          <p className="stat-number">
            {favorites.filter(t => t.category === 'podcast').length}
          </p>
        </div>
      </div>

      {/* Playlist Menu */}
      {showPlaylistMenu && selectedTrack && (
        <div className="playlist-menu-overlay" onClick={() => setShowPlaylistMenu(false)}>
          <div className="playlist-menu" onClick={(e) => e.stopPropagation()}>
            <div className="playlist-menu-header">
              <h4>Add "{selectedTrack.title}" to Playlist</h4>
              <button onClick={() => setShowPlaylistMenu(false)}>×</button>
            </div>
            <div className="playlist-menu-content">
              {userPlaylists && userPlaylists.length > 0 ? (
                userPlaylists.map(playlist => (
                  <button
                    key={playlist.id}
                    className="playlist-menu-item"
                    onClick={() => handleAddToPlaylist(playlist.id, selectedTrack.id)}
                  >
                    {playlist.name} ({playlist.trackCount || 0} tracks)
                  </button>
                ))
              ) : (
                <div className="no-playlists">
                  <p>No playlists found. Create one first!</p>
                  <Link to="/playlists" className="btn btn-primary">
                    Create Playlist
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Favorites;