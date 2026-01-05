import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const PlaylistDetail = ({ 
  playlists, 
  playlistTracks, 
  playTrack, 
  toggleFavorite, 
  removeFromPlaylist, 
  updatePlaylist 
}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [availableTracks, setAvailableTracks] = useState([]);

  useEffect(() => {
    const foundPlaylist = playlists.find(p => p.id === id);
    if (foundPlaylist) {
      setPlaylist(foundPlaylist);
      setEditData({
        name: foundPlaylist.name,
        description: foundPlaylist.description,
        isPublic: foundPlaylist.isPublic
      });
      
      // Get tracks in this playlist
      const playlistTrackIds = foundPlaylist.tracks || [];
      const playlistTracksList = playlistTracks.filter(track => 
        playlistTrackIds.includes(track.id)
      );
      setTracks(playlistTracksList);
      
      // Get tracks not in playlist
      const otherTracks = playlistTracks.filter(track => 
        !playlistTrackIds.includes(track.id)
      );
      setAvailableTracks(otherTracks);
    } else {
      navigate('/playlists');
    }
  }, [id, playlists, playlistTracks, navigate]);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (editData.name.trim()) {
      updatePlaylist(id, editData);
      setEditing(false);
    }
  };

  const handleAddTrack = (trackId) => {
    if (playlist && !playlist.tracks.includes(trackId)) {
      updatePlaylist(id, {
        tracks: [...playlist.tracks, trackId]
      });
      setShowAddModal(false);
    }
  };

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0]);
    }
  };

  const handleShuffle = () => {
    if (tracks.length > 0) {
      const randomIndex = Math.floor(Math.random() * tracks.length);
      playTrack(tracks[randomIndex]);
    }
  };

  if (!playlist) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading playlist...</p>
      </div>
    );
  }

  return (
    <div className="playlist-detail-page">
      <div className="playlist-header">
        <div className="playlist-header-image">
          <img src={playlist.coverArt} alt={playlist.name} />
        </div>
        <div className="playlist-header-info">
          <div className="playlist-type">PLAYLIST</div>
          {editing ? (
            <form onSubmit={handleEditSubmit} className="inline-edit-form">
              <input
                type="text"
                value={editData.name}
                onChange={(e) => setEditData({...editData, name: e.target.value})}
                className="edit-name-input"
                autoFocus
              />
              <textarea
                value={editData.description}
                onChange={(e) => setEditData({...editData, description: e.target.value})}
                className="edit-description-input"
                placeholder="Add description"
              />
            </form>
          ) : (
            <>
              <h1>{playlist.name}</h1>
              {playlist.description && <p className="playlist-description">{playlist.description}</p>}
            </>
          )}
          <div className="playlist-stats">
            <span className="creator">Created by {playlist.creator}</span>
            <span>•</span>
            <span>{playlist.trackCount || 0} tracks</span>
            <span>•</span>
            <span className={`privacy-status ${playlist.isPublic ? 'public' : 'private'}`}>
              {playlist.isPublic ? 'Public' : 'Private'}
            </span>
          </div>
          <div className="playlist-actions">
            <button onClick={handlePlayAll} className="btn btn-primary btn-large">
              ▶ Play All
            </button>
            <button onClick={handleShuffle} className="btn btn-outline btn-large">
              🔀 Shuffle
            </button>
            <button 
              onClick={() => setEditing(!editing)}
              className="btn btn-outline"
            >
              {editing ? 'Cancel Edit' : '✏️ Edit'}
            </button>
            <button 
              onClick={() => setShowAddModal(true)}
              className="btn btn-outline"
            >
              ＋ Add Tracks
            </button>
          </div>
          {editing && (
            <div className="edit-actions">
              <button onClick={handleEditSubmit} className="btn btn-primary btn-small">
                Save Changes
              </button>
              <button 
                onClick={() => {
                  setEditing(false);
                  setEditData({
                    name: playlist.name,
                    description: playlist.description,
                    isPublic: playlist.isPublic
                  });
                }}
                className="btn btn-outline btn-small"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Tracks Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add Tracks to Playlist</h2>
              <button onClick={() => setShowAddModal(false)} className="close-btn">
                ×
              </button>
            </div>
            <div className="modal-content">
              {availableTracks.length === 0 ? (
                <p className="empty-message">No tracks available to add</p>
              ) : (
                <div className="track-list">
                  {availableTracks.map(track => (
                    <div key={track.id} className="track-item">
                      <img src={track.coverArt} alt={track.title} />
                      <div className="track-info">
                        <h4>{track.title}</h4>
                        <p>{track.artist}</p>
                      </div>
                      <button 
                        onClick={() => handleAddTrack(track.id)}
                        className="btn btn-small"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tracks List */}
      <div className="playlist-tracks">
        <div className="tracks-header">
          <h2>Tracks ({tracks.length})</h2>
          {tracks.length === 0 && (
            <p className="empty-tracks">No tracks in this playlist yet. Add some tracks!</p>
          )}
        </div>
        
        {tracks.length > 0 && (
          <div className="tracks-table">
            <div className="table-header">
              <div className="header-number">#</div>
              <div className="header-title">Title</div>
              <div className="header-album">Album</div>
              <div className="header-duration">Duration</div>
              <div className="header-actions">Actions</div>
            </div>
            
            {tracks.map((track, index) => (
              <div key={track.id} className="track-row">
                <div className="cell-number">
                  <span className="track-number">{index + 1}</span>
                  <button 
                    onClick={() => playTrack(track)}
                    className="play-cell-btn"
                  >
                    ▶
                  </button>
                </div>
                <div className="cell-title">
                  <img src={track.coverArt} alt={track.title} />
                  <div className="track-info-cell">
                    <h4 className="track-name">{track.title}</h4>
                    <p className="track-artist">{track.artist}</p>
                  </div>
                </div>
                <div className="cell-album">
                  {track.album || 'Single'}
                </div>
                <div className="cell-duration">
                  {track.duration ? `${Math.floor(track.duration / 60)}:${(track.duration % 60).toString().padStart(2, '0')}` : '--:--'}
                </div>
                <div className="cell-actions">
                  <button 
                    onClick={() => toggleFavorite(track)}
                    className="action-btn favorite-btn"
                    title="Toggle Favorite"
                  >
                    ❤️
                  </button>
                  <button 
                    onClick={() => removeFromPlaylist(id, track.id)}
                    className="action-btn remove-btn"
                    title="Remove from Playlist"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistDetail;