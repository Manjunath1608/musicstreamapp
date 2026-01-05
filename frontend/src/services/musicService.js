import api from './api';

export const musicService = {
  getAllTracks: (params = {}) => 
    api.get('/music', { params }),

  getTrackById: (id) => 
    api.get(`/music/${id}`),

  getTracksByCategory: (category) => 
    api.get(`/music/category/${category}`),

  searchTracks: (query) => 
    api.get('/music/search', { params: { q: query } }),

  likeTrack: (trackId) => 
    api.post(`/music/${trackId}/like`),
};