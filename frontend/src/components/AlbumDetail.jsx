import React, { useState, useEffect } from 'react';
import { getReleaseDetails } from '../services/musicbrainz';

const AlbumDetail = ({ releaseId }) => {
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlbum = async () => {
      setLoading(true);
      const data = await getReleaseDetails(releaseId);
      setAlbum(data);
      setLoading(false);
    };
    
    if (releaseId) {
      fetchAlbum();
    }
  }, [releaseId]);

  if (loading) return <div>Loading album details...</div>;
  if (!album) return <div>Album not found</div>;

  return (
    <div className="album-detail">
      <div className="album-header">
        {album.coverArt && (
          <img 
            src={album.coverArt} 
            alt={album.title}
            className="album-cover"
          />
        )}
        <div className="album-info">
          <h1>{album.title}</h1>
          <p className="artist">
            {album['artist-credit']?.map((credit, index) => (
              <span key={index}>
                {credit.artist.name}
                {index < album['artist-credit'].length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
          <p>Date: {album.date}</p>
          <p>Country: {album.country}</p>
          {album.genres && album.genres.length > 0 && (
            <div className="genres">
              {album.genres.map(genre => (
                <span key={genre.name} className="genre-tag">
                  {genre.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="tracklist">
        <h2>Tracklist</h2>
        {album.media?.map((medium, index) => (
          <div key={index} className="medium">
            {album.media.length > 1 && <h3>{medium.title || `Disc ${medium.position}`}</h3>}
            <ol>
              {medium.tracks?.map(track => (
                <li key={track.id} className="track">
                  <span className="track-number">{track.number}</span>
                  <span className="track-title">{track.title}</span>
                  <span className="track-duration">
                    {track.length ? Math.floor(track.length / 60000) + ':' + 
                      Math.floor((track.length % 60000) / 1000).toString().padStart(2, '0') : ''}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlbumDetail;