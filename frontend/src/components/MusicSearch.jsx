import React, { useState } from 'react';
import { searchArtists, searchReleases, searchRecordings } from '../services/musicbrainz';

const MusicSearch = ({ playTrack, toggleFavorite, isAuthenticated, addToPlaylist, userPlaylists }) => {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState('artist');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!query.trim()) {
      setError('Please enter a search term');
      return;
    }
    
    setLoading(true);
    setResults([]);
    setError('');
    setSelectedTrack(null);
    
    try {
      let data = [];
      
      switch (searchType) {
        case 'artist':
          data = await searchArtists(query);
          break;
        case 'album':
          data = await searchReleases(query);
          break;
        case 'track':
          data = await searchRecordings(query);
          break;
        default:
          data = await searchArtists(query);
      }
      
      setResults(data);
      
      if (data.length === 0) {
        setError('No results found. Try a different search term.');
      }
    } catch (err) {
      setError('Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = (track) => {
    if (toggleFavorite && typeof toggleFavorite === 'function') {
      toggleFavorite(track);
    } else {
      console.log('Favorite functionality not available');
    }
  };

  const handleAddToPlaylist = (playlistId, trackId) => {
    if (addToPlaylist && typeof addToPlaylist === 'function') {
      addToPlaylist(playlistId, trackId);
      setShowPlaylistMenu(false);
    }
  };

  const formatDuration = (ms) => {
    if (!ms) return '--:--';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getTrackObject = (item) => {
    // Create a consistent track object from MusicBrainz data
    return {
      id: item.id,
      title: item.title || item.name,
      artist: item['artist-credit']?.[0]?.artist?.name || 'Unknown Artist',
      coverArt: item.releases?.[0]?.coverArt || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop',
      duration: item.length,
      genre: item.genre || 'Unknown',
      category: 'music'
    };
  };

  const renderResults = () => {
    if (loading) {
      return (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Searching for {searchType}s...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-state">
          <p>{error}</p>
        </div>
      );
    }

    if (results.length === 0) {
      return (
        <div className="empty-state">
          <p>Search for {searchType}s to see results</p>
        </div>
      );
    }

    switch (searchType) {
      case 'artist':
        return (
          <div className="artists-grid">
            {results.map(artist => (
              <div key={artist.id} className="artist-card" onClick={() => {
                // For artists, we could show their albums
                setSearchType('album');
                setQuery(artist.name);
                handleSearch({ preventDefault: () => {} });
              }}>
                <div className="artist-image">
                  {artist.name.charAt(0).toUpperCase()}
                </div>
                <div className="artist-info">
                  <h3>{artist.name}</h3>
                  {artist.disambiguation && (
                    <p className="artist-disambiguation">{artist.disambiguation}</p>
                  )}
                  <p className="artist-type">{artist.type || 'Artist'}</p>
                  {artist.country && (
                    <p className="artist-country">📍 {artist.country}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      case 'album':
        return (
          <div className="albums-grid">
            {results.map(album => (
              <div key={album.id} className="album-card" onClick={() => playTrack(getTrackObject(album))}>
                <img 
                  src={album.coverArt || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop'} 
                  alt={album.title}
                />
                <div className="album-info">
                  <h3>{album.title}</h3>
                  <p className="album-artist">
                    {album['artist-credit']?.[0]?.artist?.name || 'Unknown Artist'}
                  </p>
                  <p className="album-date">{album.date || 'Unknown year'}</p>
                  <div className="album-actions">
                    {isAuthenticated && (
                      <>
                        <button 
                          className="btn-favorite"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFavorite(getTrackObject(album));
                          }}
                        >
                          🤍
                        </button>
                        <button 
                          className="btn-playlist"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTrack(album);
                            setShowPlaylistMenu(true);
                          }}
                        >
                          ➕
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'track':
        return (
          <div className="tracks-list">
            {results.map((track, index) => (
              <div key={track.id} className="track-item" onClick={() => playTrack(getTrackObject(track))}>
                <div className="track-number">{index + 1}</div>
                <div className="track-info">
                  <h4 className="track-title">{track.title}</h4>
                  <p className="track-artist">
                    {track['artist-credit']?.[0]?.artist?.name || 'Unknown Artist'}
                  </p>
                </div>
                {track.releases?.[0] && (
                  <div className="track-album">
                    {track.releases[0].title}
                  </div>
                )}
                <div className="track-duration">
                  {formatDuration(track.length)}
                </div>
                <div className="track-actions">
                  {isAuthenticated && (
                    <>
                      <button 
                        className="btn-action btn-play"
                        onClick={(e) => {
                          e.stopPropagation();
                          playTrack(getTrackObject(track));
                        }}
                        title="Play"
                      >
                        ▶
                      </button>
                      <button 
                        className="btn-action btn-favorite"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(getTrackObject(track));
                        }}
                        title="Add to Favorites"
                      >
                        🤍
                      </button>
                      <button 
                        className="btn-action btn-playlist"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTrack(track);
                          setShowPlaylistMenu(true);
                        }}
                        title="Add to Playlist"
                      >
                        ➕
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="music-search-container">
      <div className="search-header">
        <h2>Search MusicBrainz Database</h2>
        <p>Find artists, albums, and tracks from around the world</p>
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-group">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search for ${searchType}s...`}
            className="search-input"
            disabled={loading}
            style={{ color: 'white', backgroundColor: '#181818' }}
          />
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="search-type-select"
            disabled={loading}
          >
            <option value="artist">Artists</option>
            <option value="album">Albums</option>
            <option value="track">Tracks</option>
          </select>
          <button 
            type="submit" 
            className="search-button"
            disabled={loading || !query.trim()}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {/* Playlist Menu */}
      {showPlaylistMenu && selectedTrack && (
        <div className="playlist-menu-overlay" onClick={() => setShowPlaylistMenu(false)}>
          <div className="playlist-menu" onClick={(e) => e.stopPropagation()}>
            <div className="playlist-menu-header">
              <h4>Add to Playlist</h4>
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
                <p className="no-playlists">No playlists found. Create one first!</p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="search-results">
        <div className="results-header">
          <h3>
            {loading ? 'Searching...' : 
             results.length > 0 ? `${results.length} ${searchType}s found` : 
             'Search Results'}
          </h3>
        </div>
        
        {renderResults()}
      </div>
    </div>
  );
};

export default MusicSearch;