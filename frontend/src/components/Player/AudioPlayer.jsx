import React, { useRef, useEffect } from 'react';
import { usePlayer } from '../../context/PlayerContext';
import { FaPlay, FaPause, FaStepForward, FaStepBackward, FaVolumeUp } from 'react-icons/fa';

const AudioPlayer = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlay,
    seek,
    setVolume
  } = usePlayer();
  
  const audioRef = useRef(null);

  useEffect(() => {
    if (!currentTrack || !audioRef.current) return;
    
    console.log('Setting audio source:', currentTrack.audio_url);
    audioRef.current.src = currentTrack.audio_url;
    audioRef.current.load();
    
    if (isPlaying) {
      audioRef.current.play().catch(error => {
        console.error('Playback failed:', error);
      });
    }
  }, [currentTrack]);

  useEffect(() => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.play().catch(error => {
        console.error('Playback failed:', error);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      // Time update handled by audio element
    }
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
  };

  const formatTime = (time) => {
    if (!time || isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!currentTrack) {
    return null;
  }

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => console.log('Duration:', e.target.duration)}
        onEnded={() => console.log('Track ended')}
        onError={(e) => console.error('Audio error:', e.target.error)}
        controls={false}
      />
      
      {/* Progress bar */}
      <div className="h-1 bg-gray-700 cursor-pointer" onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickPosition = e.clientX - rect.left;
        const percentage = clickPosition / rect.width;
        const newTime = percentage * (duration || 0);
        handleSeek({ target: { value: newTime } });
      }}>
        <div 
          className="h-full bg-green-500 transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Track info */}
          <div className="flex items-center space-x-4 flex-1">
            <img 
              src={currentTrack.cover_url || 'https://via.placeholder.com/50x50'} 
              alt={currentTrack.title}
              className="w-12 h-12 rounded"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/50x50';
              }}
            />
            <div>
              <h4 className="font-medium text-sm">{currentTrack.title}</h4>
              <p className="text-xs text-gray-400">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-6 flex-1 justify-center">
            <button className="text-gray-400 hover:text-white">
              <FaStepBackward size={20} />
            </button>
            
            <button 
              onClick={togglePlay}
              className="bg-white text-black rounded-full p-2 hover:scale-105 transition"
            >
              {isPlaying ? <FaPause size={20} /> : <FaPlay size={20} className="ml-0.5" />}
            </button>
            
            <button className="text-gray-400 hover:text-white">
              <FaStepForward size={20} />
            </button>
            
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-400">{formatTime(currentTime)}</span>
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="w-32 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs text-gray-400">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Volume */}
          <div className="flex items-center space-x-2 flex-1 justify-end">
            <FaVolumeUp className="text-gray-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              className="w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
        
        {/* Debug info */}
        <div className="text-xs text-gray-500 mt-2 text-center">
          Playing: {currentTrack.title} | URL: {currentTrack.audio_url ? currentTrack.audio_url.substring(0, 50) + '...' : 'No URL'}
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
