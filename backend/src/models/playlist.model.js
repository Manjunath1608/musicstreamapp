class Playlist {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.user_id = data.user_id;
    this.created_at = data.created_at;
    this.tracks = data.tracks || [];
  }

  static fromSupabase(data) {
    return new Playlist({
      id: data.id,
      name: data.name,
      description: data.description || '',
      user_id: data.user_id,
      created_at: data.created_at
    });
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      user_id: this.user_id,
      created_at: this.created_at,
      track_count: this.tracks.length
    };
  }
}

module.exports = Playlist;