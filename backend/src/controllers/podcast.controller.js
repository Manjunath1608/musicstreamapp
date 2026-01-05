const { supabase } = require('../config/supabase');

exports.getAllPodcasts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from('tracks')
      .select('*', { count: 'exact' })
      .eq('type', 'podcast')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    res.json({
      success: true,
      data: data || [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getPodcastById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .eq('id', id)
      .eq('type', 'podcast')
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Podcast not found'
      });
    }

    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    next(error);
  }
};

exports.getPodcastEpisodes = async (req, res, next) => {
  try {
    const { id } = req.params;

    // For now, return empty episodes array
    // In a real app, you'd have an episodes table
    res.json({
      success: true,
      data: {
        podcast: id,
        episodes: []
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.searchPodcasts = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .eq('type', 'podcast')
      .or(	itle.ilike.%%,artist.ilike.%%)
      .limit(20);

    if (error) throw error;

    res.json({
      success: true,
      data: data || []
    });
  } catch (error) {
    next(error);
  }
};
