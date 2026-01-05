const express = require('express');
const { 
  createPlaylist, 
  getUserPlaylists, 
  getPlaylistById,
  addToPlaylist,
  removeFromPlaylist,
  deletePlaylist 
} = require('../controllers/playlist.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

// All playlist routes require authentication
router.use(authMiddleware);

router.post('/', createPlaylist);
router.get('/', getUserPlaylists);
router.get('/:id', getPlaylistById);
router.post('/:id/tracks', addToPlaylist);
router.delete('/:id/tracks/:trackId', removeFromPlaylist);
router.delete('/:id', deletePlaylist);

module.exports = router;