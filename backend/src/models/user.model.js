class User {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.created_at = data.created_at;
    this.role = data.role || 'user';
  }

  static fromSupabase(data) {
    return new User({
      id: data.id,
      email: data.email,
      created_at: data.created_at,
      role: data.role
    });
  }
}

module.exports = User;