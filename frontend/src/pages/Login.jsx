import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fixed admin credentials
  const FIXED_ADMIN_EMAIL = 'developer@musicstream.com';
  const FIXED_ADMIN_PASSWORD = 'Developer@Secure123';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password');
      return;
    }
    
    setLoading(true);
    
    try {
      // Check if it's the fixed admin account
      const isAdminLogin = 
        formData.email === FIXED_ADMIN_EMAIL && 
        formData.password === FIXED_ADMIN_PASSWORD;
      
      // For demo purposes, we'll simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let userData;
      
      if (isAdminLogin) {
        // Admin login
        userData = {
          id: 1,
          username: 'Developer',
          email: FIXED_ADMIN_EMAIL,
          role: 'admin',
          token: 'admin-secure-token-' + Date.now(),
          avatar: '👨‍💻'
        };
      } else {
        // Regular user login (mock)
        userData = {
          id: Date.now(),
          username: formData.email.split('@')[0],
          email: formData.email,
          role: 'user',
          token: 'user-token-' + Date.now(),
          avatar: '👤'
        };
      }
      
      // Call parent login handler
      onLogin(userData);
      
      // Navigate based on role
      if (userData.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
      
    } catch (err) {
      setError('Login failed. Please check your credentials.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Quick login as admin (for testing)
  const handleAdminQuickLogin = () => {
    setFormData({
      email: FIXED_ADMIN_EMAIL,
      password: FIXED_ADMIN_PASSWORD
    });
    
    // Auto-submit after a short delay
    setTimeout(() => {
      const mockEvent = { preventDefault: () => {} };
      handleSubmit(mockEvent);
    }, 100);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <span className="logo-icon">🎵</span>
            <span className="logo-text">MusicStream</span>
          </Link>
          <h1>Welcome Back</h1>
          <p>Login to your account to continue streaming</p>
        </div>

        {/* Admin Quick Login */}
        <div className="admin-quick-login">
          <button 
            type="button"
            onClick={handleAdminQuickLogin}
            className="btn btn-warning btn-block"
          >
            👨‍💻 Quick Login as Developer (Admin)
          </button>
          <small className="hint">
            This will automatically fill admin credentials
          </small>
        </div>

        <div className="divider">
          <span>OR</span>
        </div>
        
        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              disabled={loading}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              disabled={loading}
              required
            />
            <div className="password-hint">
              <small>
                Admin: Use <code>{FIXED_ADMIN_EMAIL}</code> with the secure password
              </small>
            </div>
          </div>
          
          <div className="form-options">
            <label className="checkbox-label">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-link">
              Forgot password?
            </Link>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Logging in...
              </>
            ) : 'Login'}
          </button>
        </form>
        
        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/signup" className="auth-link">
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;