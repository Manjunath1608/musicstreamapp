import api from './api';

export const authService = {
  login: async (email, password) => {
    try {
      console.log('authService: Sending login request');
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      console.log('authService: Login response', { status: response.status, data });
      
      if (response.ok && data.success) {
        return { success: true, data };
      } else {
        return { 
          success: false, 
          error: data.message || 'Login failed' 
        };
      }
    } catch (error) {
      console.error('authService login error:', error);
      return { 
        success: false, 
        error: error.message || 'Network error' 
      };
    }
  },

  signup: async (email, password) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        return { success: true, data };
      } else {
        return { 
          success: false, 
          error: data.message || 'Signup failed' 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.message || 'Network error' 
      };
    }
  },

  logout: async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });
      
      const data = await response.json();
      return { success: data.success };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getProfile: async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        return { success: true, data };
      } else {
        return { success: false, error: data.message };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};
