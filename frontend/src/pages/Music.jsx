import React, { useEffect, useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { FaPlay, FaMusic, FaSpinner } from 'react-icons/fa';

const Music = () => {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { playTrack } = usePlayer();

  useEffect(() => {
    fetchTracks();
  }, []);

  const fetchTracks = async () => {
    try {
      setLoading(true);
      console.log('Fetching tracks...');
      
      // Direct fetch instead of using service
      const response = await fetch('http://localhost:5000/api/music');
      const data = await response.json();
      
      console.log('API Response:', data);
      
      if (data.success) {
        setTracks(data.data || []);
        console.log('Tracks loaded:', data.data?.length);
      } else {
        setError('Failed to load tracks');
      }
    } catch (err) {
      setError('Error loading tracks: ' + err.message);
      console.error('Fetch tracks error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = (track) => {
    console.log('Playing track:', track);
    playTrack(track);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <FaSpinner className="animate-spin text-4xl text-green-500 mb-4" />
        <p className="text-gray-400">Loading music...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎵</div>
        <h2 className="text-2xl font-bold mb-2">Error Loading Music</h2>
        <p className="text-gray-400 mb-6">{error}</p>
        <button 
          onClick={fetchTracks}
          className="btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <FaMusic /> All Music ({tracks.length} tracks)
      </h1>

      {tracks.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎵</div>
          <h2 className="text-2xl font-bold mb-2">No Music Found</h2>
          <p className="text-gray-400 mb-6">Add some tracks to your database</p>
          <button onClick={fetchTracks} className="btn-primary">
            Refresh
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tracks.map(track => (
            <div key={track.id} className="card group">
              <div className="relative overflow-hidden rounded-lg mb-4">
                <img 
                  src={track.cover_url || 'https://via.placeholder.com/300x300'} 
                  alt={track.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x300';
                  }}
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center">
                  <button 
                    onClick={() => handlePlay(track)}
                    className="bg-green-500 rounded-full p-3 hover:bg-green-600 transition"
                  >
                    <FaPlay size={20} />
                  </button>
                </div>
              </div>
              <h3 className="font-bold truncate">{track.title}</h3>
              <p className="text-sm text-gray-400 truncate">{track.artist}</p>
              {track.album && (
                <p className="text-xs text-gray-500 truncate">{track.album}</p>
              )}
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs px-2 py-1 bg-gray-700 rounded">{track.genre || 'Music'}</span>
                <span className="text-xs text-gray-500">
                  {Math.floor((track.duration || 0) / 60)}:{(track.duration || 0) % 60 < 10 ? '0' : ''}{(track.duration || 0) % 60}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Music;
