import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminUpload from '../components/AdminUpload';
import AdminTrackList from '../components/AdminTrackList';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('upload');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (!token || !storedUser) {
      navigate('/login');
      return;
    }
    
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'admin') {
      navigate('/');
      return;
    }
    
    setUser(parsedUser);
  }, [navigate]);

  if (!user) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome back, {user.username}! Manage your audio content.</p>
      </div>
      
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          📤 Upload Audio
        </button>
        <button 
          className={`tab-btn ${activeTab === 'manage' ? 'active' : ''}`}
          onClick={() => setActiveTab('manage')}
        >
          🎵 Manage Tracks
        </button>
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📊 Analytics
        </button>
      </div>
      
      <div className="admin-content">
        {activeTab === 'upload' && <AdminUpload />}
        {activeTab === 'manage' && <AdminTrackList />}
        {activeTab === 'analytics' && (
          <div className="analytics-section">
            <h2>Analytics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Tracks</h3>
                <p className="stat-number">42</p>
                <span className="stat-label">Uploaded</span>
              </div>
              <div className="stat-card">
                <h3>Total Plays</h3>
                <p className="stat-number">1,234</p>
                <span className="stat-label">This month</span>
              </div>
              <div className="stat-card">
                <h3>Users</h3>
                <p className="stat-number">89</p>
                <span className="stat-label">Active</span>
              </div>
              <div className="stat-card">
                <h3>Storage</h3>
                <p className="stat-number">2.4 GB</p>
                <span className="stat-label">Used</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;