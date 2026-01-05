import React, { useState, useEffect } from 'react';

const Podcasts = ({ playTrack, toggleFavorite }) => {
  const [podcasts, setPodcasts] = useState([]);

  useEffect(() => {
    // Fetch podcasts from API
    const mockPodcasts = [
      // Podcast data
    ];
    setPodcasts(mockPodcasts);
  }, []);

  return (
    <div className="podcasts-page">
      <h1>Podcasts</h1>
      
      <div className="podcast-categories">
        <button className="category-btn active">All</button>
        <button className="category-btn">Technology</button>
        <button className="category-btn">Business</button>
        <button className="category-btn">Entertainment</button>
        <button className="category-btn">Education</button>
      </div>
      
      <div className="podcasts-grid">
        {podcasts.map(podcast => (
          <div key={podcast.id} className="podcast-item">
            <img src={podcast.coverArt} alt={podcast.title} />
            <div className="podcast-info">
              <h3>{podcast.title}</h3>
              <p className="podcast-author">{podcast.author}</p>
              <p className="podcast-description">{podcast.description}</p>
              <div className="podcast-actions">
                <button onClick={() => playTrack(podcast)}>Play</button>
                <button onClick={() => toggleFavorite(podcast)}>
                  Favorite
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Podcasts;