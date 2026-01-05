import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Playlists = ({ playlists, createPlaylist, deletePlaylist, updatePlaylist, playlistTracks, playTrack }) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPlaylist, setNewPlaylist] = useState({
    name: '',
    description: '',
    isPublic: true
  });
  const [editingPlaylist, setEditingPlaylist] = useState(null);

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (newPlaylist.name.trim()) {
      createPlaylist(newPlaylist.name, newPlaylist.description, newPlaylist.isPublic);
      setNewPlaylist({ name: '', description: '', isPublic: true });
      setShowCreateForm(false);
    }
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    if (editingPlaylist.name.trim()) {
      updatePlaylist(editingPlaylist.id, {
        name: editingPlaylist.name,
        description: editingPlaylist.description,
        isPublic: editingPlaylist.isPublic
      });
      setEditingPlaylist(null);
    }
  };

  const getPlaylistDuration = (playlist) => {
    const trackIds = playlist.tracks || [];
    const tracks = playlistTracks.filter(track => trackIds.includes(track.id));
    const totalSeconds = tracks.reduce((sum, track) => sum + (track.duration || 0), 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="playlists-page">
      <div className="playlists-header">
        <h1>Your Playlists</h1>
        <button 
          onClick={() => setShowCreateForm(true)}
          className="btn btn-primary"
        >
          + Create New Playlist
        </button>
      </div>

      {/* Create Playlist Modal */}
      {showCreateForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Create New Playlist</h2>
              <button onClick={() => setShowCreateForm(false)} className="close-btn">
                ×
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="playlistName">Playlist Name *</label>
                <input
                  type="text"
                  id="playlistName"
                  value={newPlaylist.name}
                  onChange={(e) => setNewPlaylist({...newPlaylist, name: e.target.value})}
                  placeholder="Enter playlist name"
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label htmlFor="playlistDescription">Description</label>
                <textarea
                  id="playlistDescription"
                  value={newPlaylist.description}
                  onChange={(e) => setNewPlaylist({...newPlaylist, description: e.target.value})}
                  placeholder="Add a description (optional)"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={newPlaylist.isPublic}
                    onChange={(e) => setNewPlaylist({...newPlaylist, isPublic: e.target.checked})}
                  />
                  <span>Make playlist public</span>
                </label>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Create Playlist
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Playlist Modal */}
      {editingPlaylist && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Edit Playlist</h2>
              <button onClick={() => setEditingPlaylist(null)} className="close-btn">
                ×
              </button>
            </div>
            <form onSubmit={handleUpdateSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="editPlaylistName">Playlist Name *</label>
                <input
                  type="text"
                  id="editPlaylistName"
                  value={editingPlaylist.name}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, name: e.target.value})}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label htmlFor="editPlaylistDescription">Description</label>
                <textarea
                  id="editPlaylistDescription"
                  value={editingPlaylist.description}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, description: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={editingPlaylist.isPublic}
                    onChange={(e) => setEditingPlaylist({...editingPlaylist, isPublic: e.target.checked})}
                  />
                  <span>Make playlist public</span>
                </label>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline"
                  onClick={() => setEditingPlaylist(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {playlists.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h2>No Playlists Yet</h2>
          <p>Create your first playlist to organize your favorite tracks</p>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary"
          >
            Create Your First Playlist
          </button>
        </div>
      ) : (
        <div className="playlists-grid">
          {playlists.map(playlist => (
            <div key={playlist.id} className="playlist-item">
              <Link to={`/playlist/${playlist.id}`} className="playlist-link">
                <div className="playlist-image">
                  <img src={playlist.coverArt} alt={playlist.name} />
                  <div className="playlist-overlay">
                    <span className="play-icon">▶</span>
                  </div>
                </div>
              </Link>
              <div className="playlist-info">
                <Link to={`/playlist/${playlist.id}`} className="playlist-title">
                  <h3>{playlist.name}</h3>
                </Link>
                <p className="playlist-description">{playlist.description}</p>
                <div className="playlist-meta">
                  <span className="meta-item">
                    {playlist.trackCount || 0} tracks
                  </span>
                  <span className="meta-item">•</span>
                  <span className="meta-item">
                    {getPlaylistDuration(playlist)}
                  </span>
                  <span className="meta-item">•</span>
                  <span className={`privacy-badge ${playlist.isPublic ? 'public' : 'private'}`}>
                    {playlist.isPublic ? 'Public' : 'Private'}
                  </span>
                </div>
                <div className="playlist-actions">
                  <button 
                    onClick={() => setEditingPlaylist(playlist)}
                    className="btn btn-small"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => {
                      // Play first track or shuffle all
                      if (playlist.tracks && playlist.tracks.length > 0) {
                        const firstTrack = playlistTracks.find(t => t.id === playlist.tracks[0]);
                        if (firstTrack) playTrack(firstTrack);
                      }
                    }}
                    className="btn btn-primary btn-small"
                    disabled={!playlist.tracks || playlist.tracks.length === 0}
                  >
                    Play All
                  </button>
                  <button 
                    onClick={() => deletePlaylist(playlist.id)}
                    className="btn btn-danger btn-small"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Playlists;