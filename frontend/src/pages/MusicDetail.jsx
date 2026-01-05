import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import { musicService } from '../services/musicService';
import { FaPlay, FaHeart, FaArrowLeft, FaClock, FaMusic } from 'react-icons/fa';

const MusicDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playTrack } = usePlayer();
  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTrack();
  }, [id]);

  const fetchTrack = async () => {
    try {
      const data = await musicService.getTrackById(id);
      setTrack(data.data);
    } catch (err) {
      setError('Failed to load track');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = () => {
    if (track) {
      playTrack(track);
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (error || !track) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎵</div>
        <h2 className="text-2xl font-bold mb-2">Track Not Found</h2>
        <p className="text-gray-400 mb-6">{error || 'This track does not exist'}</p>
        <button 
          onClick={() => navigate('/music')}
          className="btn-primary flex items-center gap-2 mx-auto"
        >
          <FaArrowLeft /> Browse Music
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
      >
        <FaArrowLeft /> Back
      </button>

      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <div className="relative">
              <img 
                src={track.cover_url} 
                alt={track.title}
                className="w-full aspect-square rounded-2xl shadow-2xl"
              />
              <button
                onClick={handlePlay}
                className="absolute bottom-4 right-4 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 hover:scale-105 transition"
              >
                <FaPlay size={24} className="ml-1" />
              </button>
            </div>
          </div>

          <div className="md:w-2/3">
            <div className="mb-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/30 text-green-400 text-sm">
                <FaMusic size={12} /> {track.genre || 'Music'}
              </span>
            </div>
            
            <h1 className="text-4xl font-bold mb-2">{track.title}</h1>
            <p className="text-2xl text-gray-300 mb-6">{track.artist}</p>
            
            {track.album && (
              <div className="mb-6">
                <h3 className="text-sm text-gray-500 mb-1">Album</h3>
                <p className="text-lg">{track.album}</p>
              </div>
            )}

            <div className="flex items-center gap-6 mb-8">
              <div className="flex items-center gap-2">
                <FaClock className="text-gray-400" />
                <span>{formatDuration(track.duration)}</span>
              </div>
              <button className="flex items-center gap-2 text-gray-400 hover:text-white">
                <FaHeart /> Like
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm text-gray-500 mb-2">Uploaded</h3>
                <p>{new Date(track.created_at).toLocaleDateString()}</p>
              </div>
              
              <div>
                <h3 className="text-sm text-gray-500 mb-2">Audio URL</h3>
                <p className="text-sm text-gray-400 truncate">{track.audio_url}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">More Like This</h2>
        <p className="text-gray-400">Coming soon...</p>
      </div>
    </div>
  );
};

export default MusicDetail;
