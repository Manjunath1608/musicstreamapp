const express = require('express');
const { 
  getAllTracks, 
  getTrackById, 
  getTracksByCategory,
  searchTracks,
  likeTrack 
} = require('../controllers/music.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

// Public routes
router.get('/', getAllTracks);
router.get('/search', searchTracks);
router.get('/category/:category', getTracksByCategory);
router.get('/:id', getTrackById);

// Protected routes
router.post('/:id/like', authMiddleware, likeTrack);

module.exports = router;
