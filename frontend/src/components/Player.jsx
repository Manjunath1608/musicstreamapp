import React, { useState, useEffect, useRef } from 'react';

const Player = ({ 
  currentTrack, 
  playlist = [], 
  onTrackChange,
  isPlaying,
  setIsPlaying,
  onPlay,
  onAddToPlaylist,
  userPlaylists = [],
  toggleFavorite,
  favorites = []
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [showVolume, setShowVolume] = useState(false);
  const [showPlaylists, setShowPlaylists] = useState(false);
  const audioRef = useRef(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  useEffect(() => {
    if (currentTrack && playlist.length > 0) {
      const index = playlist.findIndex(track => track.id === currentTrack.id);
      if (index !== -1) {
        setCurrentTrackIndex(index);
      }
    }
  }, [currentTrack, playlist]);

  // Initialize audio
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      const audio = audioRef.current;
      audio.src = currentTrack.audioUrl;
      audio.volume = volume;
      
      if (currentTrack.resumeTime) {
        audio.currentTime = currentTrack.resumeTime;
      }
      
      if (isPlaying) {
        audio.play().catch(e => console.log('Auto-play prevented:', e));
      }
    }
  }, [currentTrack]);

  // Handle play/pause
  useEffect(() => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.play().catch(e => {
        console.log('Play failed:', e);
        setIsPlaying(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handlePrevious = () => {
    if (playlist.length === 0) return;
    
    let newIndex;
    if (currentTime > 5) {
      // Restart current track if > 5 seconds in
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    } else {
      // Go to previous track
      newIndex = currentTrackIndex === 0 ? playlist.length - 1 : currentTrackIndex - 1;
    }
    
    setCurrentTrackIndex(newIndex);
    if (onTrackChange && playlist[newIndex]) {
      onTrackChange(playlist[newIndex]);
    }
  };

  const handleNext = () => {
    if (playlist.length === 0) return;
    
    const newIndex = (currentTrackIndex + 1) % playlist.length;
    setCurrentTrackIndex(newIndex);
    
    if (onTrackChange && playlist[newIndex]) {
      onTrackChange(playlist[newIndex]);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const isFavorite = favorites.some(f => f.id === currentTrack?.id);

  return (
    <div className="player-container">
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onLoadedMetadata={handleTimeUpdate}
      />

      <div className="player">
        {/* Left Section: Track Info */}
        <div className="player-left">
          <div className="track-info-mini">
            <img 
              src={currentTrack?.coverArt} 
              alt={currentTrack?.title}
              className="album-art-mini"
            />
            <div className="track-details-mini">
              <h4 className="track-title-mini">{currentTrack?.title || 'No track'}</h4>
              <p className="track-artist-mini">{currentTrack?.artist || 'Unknown artist'}</p>
            </div>
            <button 
              className={`favorite-btn-mini ${isFavorite ? 'active' : ''}`}
              onClick={() => toggleFavorite(currentTrack)}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {isFavorite ? '❤️' : '🤍'}
            </button>
          </div>
        </div>

        {/* Center Section: Controls */}
        <div className="player-center">
          <div className="player-controls">
            <button 
              className="control-btn shuffle-btn"
              title="Shuffle"
            >
              🔀
            </button>
            
            <button 
              className="control-btn previous-btn"
              onClick={handlePrevious}
              disabled={playlist.length === 0}
              title="Previous"
            >
              ⏮
            </button>
            
            <button 
              className="control-btn play-btn"
              onClick={togglePlay}
              disabled={!currentTrack}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '⏸️' : '▶️'}
            </button>
            
            <button 
              className="control-btn next-btn"
              onClick={handleNext}
              disabled={playlist.length === 0}
              title="Next"
            >
              ⏭
            </button>
            
            <button 
              className="control-btn repeat-btn"
              title="Repeat"
            >
              🔁
            </button>
          </div>
          
          <div className="player-progress">
            <span className="time-current">{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="progress-slider"
            />
            <span className="time-total">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right Section: Volume & More */}
        <div className="player-right">
          <div className="player-actions">
            <button 
              className="action-btn lyrics-btn"
              title="Lyrics"
            >
              🎤
            </button>
            
            <button 
              className="action-btn queue-btn"
              title="Queue"
            >
              📃
            </button>
            
            <div className="volume-container">
              <button 
                className="action-btn volume-btn"
                onClick={() => setShowVolume(!showVolume)}
                title="Volume"
              >
                {volume === 0 ? '🔇' : volume < 0.5 ? '🔈' : '🔊'}
              </button>
              {showVolume && (
                <div className="volume-slider-container">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="volume-slider"
                  />
                </div>
              )}
            </div>
            
            <div className="playlist-dropdown">
              <button 
                className="action-btn playlist-btn"
                onClick={() => setShowPlaylists(!showPlaylists)}
                title="Add to playlist"
              >
                ➕
              </button>
              {showPlaylists && userPlaylists.length > 0 && (
                <div className="playlist-menu">
                  <div className="playlist-menu-header">
                    <span>Add to Playlist</span>
                    <button onClick={() => setShowPlaylists(false)}>×</button>
                  </div>
                  {userPlaylists.map(playlist => (
                    <button
                      key={playlist.id}
                      className="playlist-menu-item"
                      onClick={() => {
                        onAddToPlaylist(playlist.id, currentTrack.id);
                        setShowPlaylists(false);
                      }}
                    >
                      {playlist.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Player;