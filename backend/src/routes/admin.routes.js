// src/routes/admin.routes.js
const express = require('express');
const { 
  uploadTrack, 
  getAllTracksAdmin,
  deleteTrack,
  getStats 
} = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const adminMiddleware = require('../middlewares/admin.middleware');
const upload = require('../middlewares/upload.middleware');

const router = express.Router();

// Admin only routes
router.use(authMiddleware, adminMiddleware);

// Upload track
router.post('/upload', upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]), uploadTrack);

// Get all tracks (admin view)
router.get('/tracks', getAllTracksAdmin);

// Delete track
router.delete('/tracks/:id', deleteTrack);

// Get stats
router.get('/stats', getStats);

// Test route (without auth for testing)
router.get('/test-public', (req, res) => {
  res.json({ message: 'Admin public test route' });
});

module.exports = router;