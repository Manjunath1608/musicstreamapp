import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { playlistService } from '../services/playlistService';
import { FaPlus, FaMusic, FaTrash, FaPlay } from 'react-icons/fa';

const Playlists = () => {
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      const data = await playlistService.getPlaylists();
      setPlaylists(data.data || []);
    } catch (error) {
      console.error('Error fetching playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    try {
      await playlistService.createPlaylist({ name: newPlaylistName });
      setNewPlaylistName('');
      setShowCreateForm(false);
      fetchPlaylists(); // Refresh list
    } catch (error) {
      console.error('Error creating playlist:', error);
    }
  };

  const handleDeletePlaylist = async (id) => {
    if (!window.confirm('Are you sure you want to delete this playlist?')) return;

    try {
      await playlistService.deletePlaylist(id);
      fetchPlaylists(); // Refresh list
    } catch (error) {
      console.error('Error deleting playlist:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Your Playlists</h1>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <FaPlus /> New Playlist
        </button>
      </div>

      {showCreateForm && (
        <div className="mb-8 p-6 bg-gray-800 rounded-xl">
          <h2 className="text-xl font-bold mb-4">Create New Playlist</h2>
          <form onSubmit={handleCreatePlaylist} className="flex gap-4">
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Playlist name"
              className="input-field flex-1"
              autoFocus
            />
            <button type="submit" className="btn-primary">
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {playlists.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎵</div>
          <h2 className="text-2xl font-bold mb-2">No Playlists Yet</h2>
          <p className="text-gray-400 mb-6">Create your first playlist to organize your favorite tracks</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary flex items-center gap-2 mx-auto"
          >
            <FaPlus /> Create Playlist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {playlists.map((playlist) => (
            <div key={playlist.id} className="card group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg truncate">{playlist.name}</h3>
                  {playlist.description && (
                    <p className="text-sm text-gray-400 mt-1">{playlist.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDeletePlaylist(playlist.id)}
                  className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                >
                  <FaTrash />
                </button>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                <span className="flex items-center gap-1">
                  <FaMusic /> {playlist.track_count || 0} tracks
                </span>
                <span>{new Date(playlist.created_at).toLocaleDateString()}</span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => navigate(/playlists/)}
                  className="flex-1 btn-secondary text-center py-2"
                >
                  View
                </button>
                <button className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg">
                  <FaPlay />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Playlists;
