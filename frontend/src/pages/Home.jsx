import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { musicService } from '../services/musicService';
import MusicCard from '../components/MusicCard';
import { FaPlay, FaMusic, FaFire, FaHeart } from 'react-icons/fa';

const Home = () => {
  const [featuredTracks, setFeaturedTracks] = useState([]);
  const [recentTracks, setRecentTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      const [featuredData, recentData] = await Promise.all([
        musicService.getTracksByCategory('pop'),
        musicService.getAllTracks({ limit: 8 })
      ]);
      
      setFeaturedTracks(featuredData.data?.slice(0, 4) || []);
      setRecentTracks(recentData.data || []);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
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
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-8">
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
          Stream Music Anywhere
        </h1>
        <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
          Discover millions of songs, podcasts, and playlists. All free, all amazing.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/music" className="btn-primary flex items-center gap-2">
            <FaPlay /> Start Listening
          </Link>
          <Link to="/register" className="btn-secondary">
            Sign Up Free
          </Link>
        </div>
      </section>

      {/* Featured Music */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FaFire /> Trending Now
          </h2>
          <Link to="/music" className="text-green-500 hover:text-green-400">
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featuredTracks.map(track => (
            <MusicCard key={track.id} track={track} />
          ))}
        </div>
      </section>

      {/* Recent Uploads */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FaMusic /> Recently Added
          </h2>
          <Link to="/music" className="text-green-500 hover:text-green-400">
            Browse all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentTracks.map(track => (
            <div key={track.id} className="card group">
              <div className="relative overflow-hidden rounded-lg mb-4">
                <img 
                  src={track.cover_url} 
                  alt={track.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center">
                  <button className="bg-green-500 rounded-full p-3 hover:bg-green-600 transition">
                    <FaPlay size={20} />
                  </button>
                </div>
              </div>
              <h3 className="font-bold truncate">{track.title}</h3>
              <p className="text-sm text-gray-400 truncate">{track.artist}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section>
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <FaHeart /> Browse Categories
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Pop', 'Rock', 'Hip Hop', 'Jazz', 'Electronic', 'Classical', 'R&B', 'Country'].map(category => (
            <Link
              key={category}
              to={`/music?genre=${category.toLowerCase()}`}
              className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl hover:from-gray-700 hover:to-gray-800 transition duration-300 text-center"
            >
              <div className="text-4xl mb-2">🎵</div>
              <h3 className="font-bold">{category}</h3>
              <p className="text-sm text-gray-400">Explore tracks</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
