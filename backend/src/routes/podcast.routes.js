const express = require('express');
const { 
  getAllPodcasts, 
  getPodcastById,
  getPodcastEpisodes,
  searchPodcasts
} = require('../controllers/podcast.controller');

const router = express.Router();

// Public routes
router.get('/', getAllPodcasts);
router.get('/search', searchPodcasts);
router.get('/:id', getPodcastById);
router.get('/:id/episodes', getPodcastEpisodes);

module.exports = router;
