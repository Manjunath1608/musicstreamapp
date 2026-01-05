import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminTrackList = () => {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTrack, setEditingTrack] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    fetchTracks();
  }, []);

  const fetchTracks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/tracks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTracks(response.data);
    } catch (error) {
      console.error('Error fetching tracks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (trackId) => {
    if (!window.confirm('Are you sure you want to delete this track?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/tracks/${trackId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTracks(); // Refresh list
    } catch (error) {
      console.error('Error deleting track:', error);
    }
  };

  const handleEdit = (track) => {
    setEditingTrack(track);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/tracks/${editingTrack._id}`, editingTrack, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditingTrack(null);
      fetchTracks();
    } catch (error) {
      console.error('Error updating track:', error);
    }
  };

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         track.artist.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || track.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <div className="loading">Loading tracks...</div>;
  }

  return (
    <div className="admin-track-list">
      <div className="track-list-header">
        <h2>Manage Tracks ({tracks.length})</h2>
        <div className="filters">
          <input
            type="text"
            placeholder="Search tracks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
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

      {editingTrack && (
        <div className="edit-modal">
          <div className="modal-content">
            <h3>Edit Track</h3>
            <form onSubmit={handleUpdate}>
              <input
                type="text"
                value={editingTrack.title}
                onChange={(e) => setEditingTrack({...editingTrack, title: e.target.value})}
                placeholder="Title"
                required
              />
              <input
                type="text"
                value={editingTrack.artist}
                onChange={(e) => setEditingTrack({...editingTrack, artist: e.target.value})}
                placeholder="Artist"
                required
              />
              <select
                value={editingTrack.category}
                onChange={(e) => setEditingTrack({...editingTrack, category: e.target.value})}
              >
                <option value="music">Music</option>
                <option value="podcast">Podcast</option>
              </select>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Update</button>
                <button 
                  type="button" 
                  className="btn btn-outline"
                  onClick={() => setEditingTrack(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="tracks-table">
        <table>
          <thead>
            <tr>
              <th>Cover</th>
              <th>Title</th>
              <th>Artist</th>
              <th>Category</th>
              <th>Genre</th>
              <th>Plays</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTracks.map(track => (
              <tr key={track._id}>
                <td>
                  <img 
                    src={track.coverImage || '/default-cover.jpg'} 
                    alt={track.title}
                    className="track-cover-small"
                  />
                </td>
                <td>{track.title}</td>
                <td>{track.artist}</td>
                <td>
                  <span className={`category-badge ${track.category}`}>
                    {track.category}
                  </span>
                </td>
                <td>{track.genre}</td>
                <td>{track.playCount || 0}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      onClick={() => handleEdit(track)}
                      className="btn btn-small"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(track._id)}
                      className="btn btn-small btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminTrackList;