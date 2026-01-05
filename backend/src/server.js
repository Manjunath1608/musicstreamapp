// // src/server.js - Update the required routes
// const express = require('express');
// const cors = require('cors');
// const authRoutes = require('./routes/auth.routes');
// const musicRoutes = require('./routes/music.routes');  // This exists
// const playlistRoutes = require('./routes/playlist.routes');  // This exists
// const errorMiddleware = require('./middlewares/error.middleware');

// const app = express();

// // Middleware
// app.use(cors({
//   origin: ['http://localhost:3000', 'http://localhost:5173'],
//   credentials: true
// }));
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/music', musicRoutes);  // Changed from '/tracks' to '/music'
// app.use('/api/playlists', playlistRoutes);

// // Health check
// app.get('/api/health', (req, res) => {
//   res.json({ 
//     status: 'OK', 
//     message: 'Music Streaming API is running',
//     timestamp: new Date().toISOString()
//   });
// });

// // Test route
// app.get('/api/test', (req, res) => {
//   res.json({ 
//     success: true,
//     message: 'API is working!',
//     endpoints: [
//       '/api/auth/signup',
//       '/api/auth/login',
//       '/api/music',
//       '/api/playlists'
//     ]
//   });
// });

// // Admin route test (without auth for testing)
// app.get('/api/admin/test', (req, res) => {
//   res.json({ 
//     success: true,
//     message: 'Admin route is accessible!'
//   });
// });

// // Error handling
// app.use(errorMiddleware);

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
//   console.log(`📡 API available at http://localhost:${PORT}/api`);
// });



const express = require('express');
const cors = require('cors');
const path = require('path');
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

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/playlists', playlistRoutes);

// Dynamically load admin routes if file exists
const adminRoutesPath = path.join(__dirname, 'routes', 'admin.routes.js');
const fs = require('fs');

if (fs.existsSync(adminRoutesPath)) {
  try {
    const adminRoutes = require(adminRoutesPath);
    app.use('/api/admin', adminRoutes);
    console.log('✅ Admin routes loaded successfully');
  } catch (error) {
    console.error('❌ Error loading admin routes:', error.message);
  }
} else {
  console.log('⚠️ Admin routes file not found at:', adminRoutesPath);
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Music Streaming API is running',
    timestamp: new Date().toISOString(),
    adminRoutes: fs.existsSync(adminRoutesPath) ? 'Available' : 'Not found'
  });
});

// Test endpoints
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true,
    message: 'API is working!',
    endpoints: [
      '/api/health',
      '/api/auth/signup',
      '/api/auth/login',
      '/api/music',
      '/api/playlists',
      '/api/admin/upload'
    ]
  });
});

// Admin test endpoint (without auth for testing)
app.get('/api/admin/test', (req, res) => {
  res.json({ 
    success: true,
    message: 'Admin test endpoint is working!',
    timestamp: new Date().toISOString()
  });
});

// Admin upload test endpoint (without auth middleware temporarily)
app.post('/api/admin/upload-test', (req, res) => {
  console.log('Upload test endpoint hit');
  res.json({ 
    success: true,
    message: 'Upload test endpoint works!',
    body: req.body
  });
});

// Error handling
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🔧 Admin routes: ${fs.existsSync(adminRoutesPath) ? '✅ Available' : '❌ Not found'}`);
});