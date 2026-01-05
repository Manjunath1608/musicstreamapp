import React, { useState } from 'react';
import { searchArtists, searchReleases, searchRecordings } from '../services/musicbrainz';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    
    try {
      // All these will use caching automatically!
      const artistsData = await searchArtists(query);
      const albumsData = await searchReleases(query);
      const tracksData = await searchRecordings(query);
      
      setArtists(artistsData);
      setAlbums(albumsData);
      setTracks(tracksData);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <h1>Music Search</h1>
      
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for artists, albums, or tracks..."
          className="search-input"
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {loading && <p>Loading results...</p>}

      {!loading && (
        <>
          <div className="results-section">
            <h2>Artists ({artists.length})</h2>
            <div className="results-grid">
              {artists.slice(0, 5).map(artist => (
                <div key={artist.id} className="result-card">
                  <h3>{artist.name}</h3>
                  {artist.disambiguation && (
                    <p className="disambiguation">{artist.disambiguation}</p>
                  )}
                  <p>Type: {artist.type || 'Unknown'}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="results-section">
            <h2>Albums ({albums.length})</h2>
            <div className="results-grid">
              {albums.slice(0, 5).map(album => (
                <div key={album.id} className="result-card">
                  <h3>{album.title}</h3>
                  <p>Artist: {album['artist-credit']?.[0]?.artist?.name || 'Unknown'}</p>
                  <p>Date: {album.date || 'Unknown'}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="results-section">
            <h2>Tracks ({tracks.length})</h2>
            <div className="results-grid">
              {tracks.slice(0, 5).map(track => (
                <div key={track.id} className="result-card">
                  <h3>{track.title}</h3>
                  <p>Artist: {track['artist-credit']?.[0]?.artist?.name || 'Unknown'}</p>
                  <p>Length: {track.length ? Math.floor(track.length / 60000) + 'm' : 'Unknown'}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SearchPage;