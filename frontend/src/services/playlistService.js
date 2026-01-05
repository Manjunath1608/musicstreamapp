import api from './api';

export const playlistService = {
  createPlaylist: (data) => 
    api.post('/playlists', data),

  getPlaylists: () => 
    api.get('/playlists'),

  getPlaylistById: (id) => 
    api.get(`/playlists/${id}`),

  addToPlaylist: (playlistId, trackId) => 
    api.post(`/playlists/${playlistId}/tracks`, { track_id: trackId }),

  removeFromPlaylist: (playlistId, trackId) => 
    api.delete(`/playlists/${playlistId}/tracks/${trackId}`),

  deletePlaylist: (playlistId) => 
    api.delete(`/playlists/${playlistId}`),
};
