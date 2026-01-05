const { supabase } = require('../config/supabase');
const Track = require('../models/track.model');

exports.getAllTracks = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, genre } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('tracks')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (genre && genre !== 'all') {
      query = query.eq('genre', genre);
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);

    if (error) throw error;

    const tracks = data.map(track => Track.fromSupabase(track).toJSON());

    res.json({
      success: true,
      data: tracks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getTrackById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Track not found'
      });
    }

    res.json({
      success: true,
      data: Track.fromSupabase(data).toJSON()
    });
  } catch (error) {
    next(error);
  }
};

exports.getTracksByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;

    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .eq('genre', category)
      .limit(20);

    if (error) throw error;

    const tracks = data.map(track => Track.fromSupabase(track).toJSON());

    res.json({
      success: true,
      data: tracks
    });
  } catch (error) {
    next(error);
  }
};

exports.searchTracks = async (req, res, next) => {
  try {
    const { q, type = 'all' } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    let query = supabase
      .from('tracks')
      .select('*')
      .or(`title.ilike.%${q}%,artist.ilike.%${q}%`)
      .limit(20);

    const { data, error } = await query;

    if (error) throw error;

    const tracks = data.map(track => Track.fromSupabase(track).toJSON());

    res.json({
      success: true,
      data: tracks
    });
  } catch (error) {
    next(error);
  }
};

exports.likeTrack = async (req, res, next) => {
  try {
    const { id: trackId } = req.params;
    const userId = req.user.id;

    // Check if already liked
    const { data: existing } = await supabase
      .from('likes')
      .select('*')
      .eq('user_id', userId)
      .eq('track_id', trackId)
      .single();

    if (existing) {
      // Unlike
      await supabase
        .from('likes')
        .delete()
        .eq('id', existing.id);

      res.json({
        success: true,
        message: 'Track unliked',
        liked: false
      });
    } else {
      // Like
      await supabase
        .from('likes')
        .insert([{
          user_id: userId,
          track_id: trackId
        }]);

      res.json({
        success: true,
        message: 'Track liked',
        liked: true
      });
    }
  } catch (error) {
    next(error);
  }
};