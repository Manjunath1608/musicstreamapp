import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { playlistService } from '../services/playlistService';
import { usePlayer } from '../context/PlayerContext';
import { FaPlay, FaTrash, FaArrowLeft, FaMusic, FaPlus } from 'react-icons/fa';

const PlaylistDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playTrack } = usePlayer();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlaylist();
  }, [id]);

  const fetchPlaylist = async () => {
    try {
      const data = await playlistService.getPlaylistById(id);
      setPlaylist(data.data);
    } catch (error) {
      console.error('Error fetching playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveTrack = async (trackId) => {
    if (!window.confirm('Remove this track from playlist?')) return;

    try {
      await playlistService.removeFromPlaylist(id, trackId);
      fetchPlaylist(); // Refresh
    } catch (error) {
      console.error('Error removing track:', error);
    }
  };

  const handlePlayAll = () => {
    if (playlist?.tracks?.length > 0) {
      playTrack(playlist.tracks[0]);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎵</div>
        <h2 className="text-2xl font-bold mb-2">Playlist Not Found</h2>
        <p className="text-gray-400 mb-6">This playlist does not exist or you don't have access</p>
        <button 
          onClick={() => navigate('/playlists')}
          className="btn-primary flex items-center gap-2 mx-auto"
        >
          <FaArrowLeft /> Back to Playlists
        </button>
      </div>
    );
  }

  return (
    <div>
      <button 
        onClick={() => navigate('/playlists')}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
      >
        <FaArrowLeft /> Back to Playlists
      </button>

      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-8 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">{playlist.name}</h1>
            {playlist.description && (
              <p className="text-gray-300">{playlist.description}</p>
            )}
            <div className="flex items-center gap-4 mt-4 text-gray-400">
              <span className="flex items-center gap-2">
                <FaMusic /> {playlist.tracks?.length || 0} tracks
              </span>
              <span>•</span>
              <span>Created {new Date(playlist.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          
          <button
            onClick={handlePlayAll}
            className="btn-primary flex items-center gap-2"
            disabled={!playlist.tracks?.length}
          >
            <FaPlay /> Play All
          </button>
        </div>
      </div>

      {playlist.tracks?.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎵</div>
          <h2 className="text-2xl font-bold mb-2">No Tracks Yet</h2>
          <p className="text-gray-400 mb-6">Add tracks to this playlist from the Music page</p>
          <button 
            onClick={() => navigate('/music')}
            className="btn-primary flex items-center gap-2 mx-auto"
          >
            <FaPlus /> Browse Music
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {playlist.tracks?.map((track, index) => (
            <div key={track.id} className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-800 group">
              <span className="text-gray-500 w-8">{index + 1}</span>
              
              <img 
                src={track.cover_url} 
                alt={track.title}
                className="w-12 h-12 rounded-md object-cover"
              />
              
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{track.title}</h3>
                <p className="text-sm text-gray-400 truncate">{track.artist}</p>
              </div>
              
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">
                  {Math.floor((track.duration || 180) / 60)}:{(track.duration || 180) % 60 < 10 ? '0' : ''}{(track.duration || 180) % 60}
                </span>
                
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={() => playTrack(track)}
                    className="p-2 rounded-full hover:bg-gray-700"
                  >
                    <FaPlay />
                  </button>
                  <button
                    onClick={() => handleRemoveTrack(track.id)}
                    className="p-2 rounded-full hover:bg-red-900/30 text-red-400"
                  >
                    <FaTrash />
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

export default PlaylistDetail;
