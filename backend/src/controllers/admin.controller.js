const { supabase, supabaseAdmin } = require('../config/supabase');
const { getUniqueFilename, validateAudioFile, validateImageFile, ensureUploadDir } = require('../utils/fileUpload.util');
const fs = require('fs');
const path = require('path');

exports.uploadTrack = async (req, res, next) => {
  try {
    if (!req.files || !req.files.audio) {
      return res.status(400).json({
        success: false,
        message: 'Audio file is required'
      });
    }

    const audioFile = req.files.audio[0];
    const coverFile = req.files.cover ? req.files.cover[0] : null;

    // Validate audio file
    const audioValidation = validateAudioFile(audioFile);
    if (!audioValidation.valid) {
      return res.status(400).json({
        success: false,
        message: audioValidation.error
      });
    }

    // Validate image file if provided
    if (coverFile) {
      const imageValidation = validateImageFile(coverFile);
      if (!imageValidation.valid) {
        return res.status(400).json({
          success: false,
          message: imageValidation.error
        });
      }
    }

    const { title, artist, album, duration, genre } = req.body;

    if (!title || !artist) {
      return res.status(400).json({
        success: false,
        message: 'Title and artist are required'
      });
    }

    // In a real app, you would upload to cloud storage
    // For now, we'll just save the file path
    const audioUrl = /uploads/;
    const coverUrl = coverFile ? /uploads/ : null;

    const { data, error } = await supabaseAdmin
      .from('tracks')
      .insert([{
        title: title.trim(),
        artist: artist.trim(),
        album: album?.trim() || null,
        duration: duration ? parseInt(duration) : null,
        genre: genre?.trim() || 'Unknown',
        audio_url: audioUrl,
        cover_url: coverUrl,
        user_id: req.user.id,
        type: 'music'
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Track uploaded successfully',
      data: data
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllTracksAdmin = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('tracks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: data || []
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteTrack = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: track, error: fetchError } = await supabaseAdmin
      .from('tracks')
      .select('audio_url, cover_url')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    // Delete the track
    const { error } = await supabaseAdmin
      .from('tracks')
      .delete()
      .eq('id', id);

    if (error) throw error;

    // Clean up files (optional)
    if (track.audio_url && track.audio_url.startsWith('/uploads/')) {
      const audioPath = path.join(__dirname, '..', '..', track.audio_url);
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }
    }

    if (track.cover_url && track.cover_url.startsWith('/uploads/')) {
      const coverPath = path.join(__dirname, '..', '..', track.cover_url);
      if (fs.existsSync(coverPath)) {
        fs.unlinkSync(coverPath);
      }
    }

    res.json({
      success: true,
      message: 'Track deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    // Get total tracks count
    const { count: tracksCount, error: tracksError } = await supabaseAdmin
      .from('tracks')
      .select('*', { count: 'exact', head: true });

    if (tracksError) throw tracksError;

    // Get total users count
    const { count: usersCount, error: usersError } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (usersError) throw usersError;

    // Get total playlists count
    const { count: playlistsCount, error: playlistsError } = await supabaseAdmin
      .from('playlists')
      .select('*', { count: 'exact', head: true });

    if (playlistsError) throw playlistsError;

    res.json({
      success: true,
      data: {
        tracks: tracksCount || 0,
        users: usersCount || 0,
        playlists: playlistsCount || 0
      }
    });
  } catch (error) {
    next(error);
  }
};
