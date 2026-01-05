import React from 'react';
import { usePlayer } from '../context/PlayerContext';
import { FaPlay, FaHeart, FaEllipsisH } from 'react-icons/fa';
import { musicService } from '../services/musicService';
import { useAuth } from '../context/AuthContext';

const MusicCard = ({ track, showActions = true }) => {
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const { isAuthenticated } = useAuth();
  const [isLiked, setIsLiked] = React.useState(false);

  const handlePlay = () => {
    playTrack(track);
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) return;
    
    try {
      await musicService.likeTrack(track.id);
      setIsLiked(!isLiked);
    } catch (error) {
      console.error('Error liking track:', error);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isCurrentTrackPlaying = currentTrack?.id === track.id && isPlaying;

  return (
    <div className="group flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800 transition duration-200">
      <div className="relative">
        <img 
          src={track.cover_url} 
          alt={track.title}
          className="w-16 h-16 rounded-md object-cover"
        />
        <button
          onClick={handlePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition duration-200 rounded-md"
        >
          {isCurrentTrackPlaying ? (
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
              <div className="w-3 h-3 bg-black rounded-sm"></div>
            </div>
          ) : (
            <FaPlay className="text-white" />
          )}
        </button>
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-medium truncate">{track.title}</h3>
        <p className="text-sm text-gray-400 truncate">{track.artist}</p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>{track.genre}</span>
          <span>•</span>
          <span>{formatDuration(track.duration || 180)}</span>
        </div>
      </div>

      {showActions && (
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition duration-200">
          <button
            onClick={handleLike}
            className={`p-2 rounded-full hover:bg-gray-700 ${isLiked ? 'text-red-500' : 'text-gray-400'}`}
          >
            <FaHeart />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-700 text-gray-400">
            <FaEllipsisH />
          </button>
        </div>
      )}
    </div>
  );
};

export default MusicCard;