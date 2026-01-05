const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;

exports.validateEmail = (email) => {
  return emailRegex.test(email);
};

exports.validatePassword = (password) => {
  return passwordRegex.test(password);
};

exports.validateTrackData = (data) => {
  const errors = [];
  
  if (!data.title || data.title.trim().length < 2) {
    errors.push('Title must be at least 2 characters long');
  }
  
  if (!data.artist || data.artist.trim().length < 2) {
    errors.push('Artist name must be at least 2 characters long');
  }
  
  if (data.duration && (isNaN(data.duration) || data.duration < 0)) {
    errors.push('Duration must be a positive number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

exports.sanitizeString = (str) => {
  if (!str) return '';
  return str.trim().replace(/[<>]/g, '');
};

exports.sanitizeTrackData = (data) => {
  const sanitized = {};
  
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      sanitized[key] = this.sanitizeString(value);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
};