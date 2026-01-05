const { supabase } = require('../config/supabase');
const Playlist = require('../models/playlist.model');

exports.createPlaylist = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const userId = req.user.id;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Playlist name is required'
      });
    }

    const { data, error } = await supabase
      .from('playlists')
      .insert([{
        name,
        description: description || '',
        user_id: userId
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Playlist created successfully',
      data: Playlist.fromSupabase(data).toJSON()
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserPlaylists = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('playlists')
      .select(`
        *,
        playlist_tracks (
          track_id
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const playlists = data.map(item => {
      const playlist = Playlist.fromSupabase(item);
      playlist.tracks = item.playlist_tracks;
      return playlist.toJSON();
    });

    res.json({
      success: true,
      data: playlists
    });
  } catch (error) {
    next(error);
  }
};

exports.getPlaylistById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Get playlist with tracks
    const { data, error } = await supabase
      .from('playlists')
      .select(`
        *,
        playlist_tracks (
          track_id,
          tracks (*)
        )
      `)
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    const playlist = Playlist.fromSupabase(data);
    playlist.tracks = data.playlist_tracks.map(pt => pt.tracks);

    res.json({
      success: true,
      data: playlist
    });
  } catch (error) {
    next(error);
  }
};

exports.addToPlaylist = async (req, res, next) => {
  try {
    const { id: playlistId } = req.params;
    const { track_id } = req.body;
    const userId = req.user.id;

    if (!track_id) {
      return res.status(400).json({
        success: false,
        message: 'Track ID is required'
      });
    }

    // Verify playlist ownership
    const { data: playlist } = await supabase
      .from('playlists')
      .select('*')
      .eq('id', playlistId)
      .eq('user_id', userId)
      .single();

    if (!playlist) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this playlist'
      });
    }

    // Add track to playlist
    const { error } = await supabase
      .from('playlist_tracks')
      .insert([{
        playlist_id: playlistId,
        track_id: track_id
      }]);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Track added to playlist'
    });
  } catch (error) {
    next(error);
  }
};

exports.removeFromPlaylist = async (req, res, next) => {
  try {
    const { id: playlistId, trackId } = req.params;
    const userId = req.user.id;

    // Verify playlist ownership
    const { data: playlist } = await supabase
      .from('playlists')
      .select('*')
      .eq('id', playlistId)
      .eq('user_id', userId)
      .single();

    if (!playlist) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this playlist'
      });
    }

    // Remove track from playlist
    const { error } = await supabase
      .from('playlist_tracks')
      .delete()
      .eq('playlist_id', playlistId)
      .eq('track_id', trackId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Track removed from playlist'
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePlaylist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify playlist ownership
    const { data: playlist } = await supabase
      .from('playlists')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (!playlist) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this playlist'
      });
    }

    // Delete playlist (cascade will delete playlist_tracks)
    const { error } = await supabase
      .from('playlists')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Playlist deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};