class Track {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.artist = data.artist;
    this.album = data.album;
    this.duration = data.duration;
    this.genre = data.genre;
    this.audio_url = data.audio_url;
    this.cover_url = data.cover_url;
    this.created_at = data.created_at;
    this.user_id = data.user_id;
  }

  static fromSupabase(data) {
    return new Track({
      id: data.id,
      title: data.title,
      artist: data.artist,
      album: data.album || null,
      duration: data.duration || 0,
      genre: data.genre || 'Unknown',
      audio_url: data.audio_url,
      cover_url: data.cover_url || 'https://via.placeholder.com/300x300',
      created_at: data.created_at,
      user_id: data.user_id
    });
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      artist: this.artist,
      album: this.album,
      duration: this.duration,
      genre: this.genre,
      audio_url: this.audio_url,
      cover_url: this.cover_url,
      created_at: this.created_at
    };
  }
}

module.exports = Track;