import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAdminInfo, setShowAdminInfo] = useState(false);
  const navigate = useNavigate();

  // Fixed admin credentials (only this account can be admin)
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
    
    // Validation
    if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('All fields are required');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    
    // Password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(formData.password)) {
      setError('Password must contain uppercase, lowercase, number, and special character');
      return;
    }
    
    setLoading(true);
    
    try {
      // Check if trying to register as admin
      const isAdminRegistration = 
        formData.email === FIXED_ADMIN_EMAIL && 
        formData.password === FIXED_ADMIN_PASSWORD;
      
      // Normal user registration
      const response = await axios.post('http://localhost:5000/api/auth/signup', {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: isAdminRegistration ? 'admin' : 'user'
      });
      
      // Store user data
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Redirect based on role
      if (response.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
      
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
      console.error('Signup error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Developer/admin login button (bypasses registration)
  const handleDeveloperLogin = () => {
    const developerUser = {
      username: 'Developer',
      email: FIXED_ADMIN_EMAIL,
      role: 'admin',
      token: 'admin-secure-token-' + Date.now()
    };
    
    // Store admin data
    localStorage.setItem('token', developerUser.token);
    localStorage.setItem('user', JSON.stringify(developerUser));
    
    // Redirect to admin dashboard
    navigate('/admin');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <span className="logo-icon">🎵</span>
            <span className="logo-text">MusicStream</span>
          </Link>
          <h1>Create Account</h1>
          <p>Sign up to start streaming unlimited music</p>
        </div>
        
        {/* Developer Admin Login Button */}
        <div className="developer-admin-section">
          <h3>🔐 Developer/Admin Access</h3>
          <button 
            onClick={handleDeveloperLogin}
            className="btn btn-warning btn-block"
          >
            Login as Developer (Admin)
          </button>
          <button 
            type="button"
            onClick={() => setShowAdminInfo(!showAdminInfo)}
            className="btn btn-link"
          >
            {showAdminInfo ? 'Hide Admin Credentials' : 'Show Admin Credentials'}
          </button>
          
          {showAdminInfo && (
            <div className="admin-info">
              <p><strong>Fixed Admin Account:</strong></p>
              <p>📧 Email: <code>{FIXED_ADMIN_EMAIL}</code></p>
              <p>🔑 Password: <code>Developer@Secure123</code></p>
              <small className="hint">
                ⚠️ This is the only account that gets admin privileges.
                Keep these credentials secure!
              </small>
            </div>
          )}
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
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              disabled={loading}
              required
            />
          </div>
          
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
            <div className="password-requirements">
              <small>Must contain:</small>
              <ul>
                <li className={formData.password.length >= 8 ? 'valid' : ''}>
                  ✓ At least 8 characters
                </li>
                <li className={/[a-z]/.test(formData.password) ? 'valid' : ''}>
                  ✓ Lowercase letter
                </li>
                <li className={/[A-Z]/.test(formData.password) ? 'valid' : ''}>
                  ✓ Uppercase letter
                </li>
                <li className={/\d/.test(formData.password) ? 'valid' : ''}>
                  ✓ Number
                </li>
                <li className={/[@$!%*?&]/.test(formData.password) ? 'valid' : ''}>
                  ✓ Special character
                </li>
              </ul>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              disabled={loading}
              required
            />
            {formData.password && formData.confirmPassword && (
              <small className={formData.password === formData.confirmPassword ? 'text-success' : 'text-error'}>
                {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
              </small>
            )}
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Creating Account...
              </>
            ) : 'Sign Up'}
          </button>
        </form>
        
        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Log in here
            </Link>
          </p>
          
          <div className="terms">
            <p className="small-text">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;