import React, { useState, useEffect } from 'react';

const Browse = ({ playTrack, toggleFavorite, playlist, userPlaylists, addToPlaylist }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredTracks, setFilteredTracks] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);

  const categories = [
    { id: 'all', name: 'All', icon: '🎵' },
    { id: 'music', name: 'Music', icon: '🎶' },
    { id: 'podcast', name: 'Podcasts', icon: '🎙️' }
  ];

  const genres = [
    { id: 'all', name: 'All Genres' },
    { id: 'pop', name: 'Pop', color: '#FF6B6B' },
    { id: 'rock', name: 'Rock', color: '#4ECDC4' },
    { id: 'hiphop', name: 'Hip Hop', color: '#FFD166' },
    { id: 'electronic', name: 'Electronic', color: '#06D6A0' },
    { id: 'jazz', name: 'Jazz', color: '#118AB2' },
    { id: 'classical', name: 'Classical', color: '#073B4C' },
    { id: 'rnb', name: 'R&B', color: '#EF476F' },
    { id: 'country', name: 'Country', color: '#7209B7' }
  ];

  useEffect(() => {
    let filtered = [...playlist];
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(track => track.category === selectedCategory);
    }
    
    // Filter by genre
    if (selectedGenre !== 'all') {
      filtered = filtered.filter(track => track.genre?.toLowerCase() === selectedGenre);
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(track =>
        track.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Sort tracks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return (b.playCount || 0) - (a.playCount || 0);
        case 'newest':
          return (b.id || '').localeCompare(a.id || '');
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
    
    setFilteredTracks(filtered);
  }, [playlist, selectedCategory, selectedGenre, searchTerm, sortBy]);

  const handleAddToPlaylist = (playlistId, trackId) => {
    if (addToPlaylist && typeof addToPlaylist === 'function') {
      addToPlaylist(playlistId, trackId);
      setShowPlaylistMenu(false);
      setSelectedTrack(null);
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '--:--';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getCategoryStats = () => {
    const musicCount = playlist.filter(t => t.category === 'music').length;
    const podcastCount = playlist.filter(t => t.category === 'podcast').length;
    return { musicCount, podcastCount };
  };

  const { musicCount, podcastCount } = getCategoryStats();

  return (
    <div className="browse-page">
      <div className="browse-header">
        <h1>Browse Music & Podcasts</h1>
        <p className="subtitle">Discover {playlist.length} tracks available for streaming</p>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🎵</div>
            <div className="stat-info">
              <h3>{musicCount}</h3>
              <p>Music Tracks</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎙️</div>
            <div className="stat-info">
              <h3>{podcastCount}</h3>
              <p>Podcasts</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-info">
              <h3>{playlist.length}</h3>
              <p>Total Tracks</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search tracks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            style={{ color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
          />
          <span className="search-icon">🔍</span>
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="clear-search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="category-filters">
          <h3>Categories</h3>
          <div className="category-buttons">
            {categories.map(category => (
              <button
                key={category.id}
                className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <span className="category-icon">{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="genre-filters">
          <h3>Genres</h3>
          <div className="genre-buttons">
            {genres.map(genre => (
              <button
                key={genre.id}
                className={`genre-btn ${selectedGenre === genre.id ? 'active' : ''}`}
                onClick={() => setSelectedGenre(genre.id)}
                style={genre.color ? { '--genre-color': genre.color } : {}}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>

        <div className="sort-filters">
          <h3>Sort By</h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="popular">Most Popular</option>
            <option value="newest">Newest First</option>
            <option value="title">Title (A-Z)</option>
            <option value="artist">Artist (A-Z)</option>
            <option value="duration">Duration</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      <div className="results-section">
        <div className="results-header">
          <h2>
            {filteredTracks.length} {selectedCategory !== 'all' ? selectedCategory : ''} Tracks
            {selectedGenre !== 'all' ? ` in ${genres.find(g => g.id === selectedGenre)?.name}` : ''}
          </h2>
          <p className="results-count">
            Showing {filteredTracks.length} of {playlist.length} tracks
          </p>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🎵</div>
            <h3>No tracks found</h3>
            <p>Try adjusting your filters or search term</p>
            <button 
              onClick={() => {
                setSelectedCategory('all');
                setSelectedGenre('all');
                setSearchTerm('');
              }}
              className="btn btn-primary"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="tracks-grid">
            {filteredTracks.map(track => (
              <div key={track.id} className="track-card" onClick={() => playTrack(track)}>
                <div className="track-image">
                  <img src={track.coverArt} alt={track.title} />
                  <div className="play-overlay">
                    <span className="play-icon">▶</span>
                  </div>
                  {track.playCount > 100 && (
                    <div className="popular-badge">
                      🔥 {(track.playCount || 0).toLocaleString()} plays
                    </div>
                  )}
                  {track.category === 'podcast' && (
                    <div className="podcast-badge">
                      🎙️ Podcast
                    </div>
                  )}
                </div>
                <div className="track-info">
                  <h3 className="track-title">{track.title}</h3>
                  <p className="track-artist">{track.artist}</p>
                  <div className="track-meta">
                    <span className="track-genre">{track.genre}</span>
                    <span className="track-duration">{formatDuration(track.duration)}</span>
                  </div>
                  <div className="track-actions">
                    <button 
                      className="action-btn favorite-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(track);
                      }}
                      title="Toggle Favorite"
                    >
                      🤍
                    </button>
                    <button 
                      className="action-btn playlist-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTrack(track);
                        setShowPlaylistMenu(true);
                      }}
                      title="Add to Playlist"
                    >
                      ➕
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Browse;