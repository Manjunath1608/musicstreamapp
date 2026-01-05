import React from 'react';

const UserProfile = ({ user, recentlyPlayed, favorites, playTrack }) => {
  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          {user?.username?.charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <h1>{user?.username}</h1>
          <p className="profile-email">{user?.email}</p>
          <p className="profile-role">
            Account type: <span className="role-badge">{user?.role}</span>
          </p>
        </div>
      </div>
      
      <div className="profile-stats">
        <div className="stat-card">
          <h3>Listening Time</h3>
          <p className="stat-number">42h 15m</p>
        </div>
        <div className="stat-card">
          <h3>Favorite Tracks</h3>
          <p className="stat-number">{favorites.length}</p>
        </div>
        <div className="stat-card">
          <h3>Playlists</h3>
          <p className="stat-number">5</p>
        </div>
      </div>
      
      {recentlyPlayed.length > 0 && (
        <section className="profile-section">
          <h2>Recently Played</h2>
          <div className="track-list">
            {recentlyPlayed.slice(0, 10).map(track => (
              <div key={track.id} className="track-item">
                <img src={track.coverArt} alt={track.title} />
                <div className="track-details">
                  <h4>{track.title}</h4>
                  <p>{track.artist}</p>
                </div>
                <button onClick={() => playTrack(track)} className="play-btn">
                  Play
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default UserProfile;