import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaHome, FaMusic, FaPodcast, FaSearch, 
  FaUser, FaSignOutAlt, FaBars, FaTimes,
  FaPlus, FaHeadphones
} from 'react-icons/fa';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 glass-effect z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <FaHeadphones />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
              MusicStream
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 flex-1 mx-8">
            <Link to="/" className="flex items-center space-x-2 hover:text-green-400 transition">
              <FaHome /> <span>Home</span>
            </Link>
            <Link to="/music" className="flex items-center space-x-2 hover:text-green-400 transition">
              <FaMusic /> <span>Music</span>
            </Link>
            
            {isAuthenticated && (
              <Link to="/playlists" className="flex items-center space-x-2 hover:text-green-400 transition">
                <FaPlus /> <span>Playlists</span>
              </Link>
            )}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:block flex-1 max-w-md">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search music..."
                className="w-full px-4 py-2 pl-10 bg-gray-800 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
            </div>
          </form>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <FaUser />
                  </div>
                  <span className="text-sm">{user?.email?.split('@')[0]}</span>
                </div>
                {user?.role === 'admin' && (
                  <Link to="/admin/upload" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-full text-sm">
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-full text-sm"
                >
                  <FaSignOutAlt /> <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 hover:text-green-400">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-800"
          >
            {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-700 py-4">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search music..."
                  className="w-full px-4 py-2 pl-10 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
              </div>
            </form>
            
            <div className="space-y-2">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800"
              >
                <FaHome /> <span>Home</span>
              </Link>
              <Link
                to="/music"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800"
              >
                <FaMusic /> <span>Music</span>
              </Link>
              
              {isAuthenticated && (
                <>
                  <Link
                    to="/playlists"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800"
                  >
                    <FaPlus /> <span>Playlists</span>
                  </Link>
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin/upload"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800"
                    >
                      <FaUser /> <span>Admin Panel</span>
                    </Link>
                  )}
                </>
              )}
              
              <div className="border-t border-gray-700 pt-4 mt-4">
                {isAuthenticated ? (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-800">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <FaUser />
                      </div>
                      <div>
                        <p className="font-medium">{user?.email?.split('@')[0]}</p>
                        <p className="text-xs text-gray-400">{user?.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-3 p-3 rounded-lg bg-red-900/30 hover:bg-red-900/50"
                    >
                      <FaSignOutAlt /> <span>Logout</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link
                      to="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-center p-3 rounded-lg bg-gray-800 hover:bg-gray-700"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-center p-3 rounded-lg btn-primary"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;