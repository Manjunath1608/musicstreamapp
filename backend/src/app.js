const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const musicRoutes = require('./routes/music.routes');
const playlistRoutes = require('./routes/playlist.routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/playlists', playlistRoutes);

// Add podcast routes only if file exists
try {
  const podcastRoutes = require('./routes/podcast.routes');
  app.use('/api/podcasts', podcastRoutes);
  console.log('✅ Podcast routes loaded');
} catch (error) {
  console.log('⚠️  Podcast routes not found, skipping...');
}

// Add admin routes only if file exists
try {
  const adminRoutes = require('./routes/admin.routes');
  app.use('/api/admin', adminRoutes);
  console.log('✅ Admin routes loaded');
} catch (error) {
  console.log('⚠️  Admin routes not found, skipping...');
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Music Streaming API is running',
    timestamp: new Date().toISOString()
  });
});

// Test route
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true,
    message: 'API is working!',
    endpoints: [
      '/api/auth/signup',
      '/api/auth/login',
      '/api/music',
      '/api/playlists'
    ]
  });
});

// Error handling
app.use(errorMiddleware);

module.exports = app;
